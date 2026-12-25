export type AdminKV = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
};

export type AdminEmail = {
  send(message: {
    to: string;
    from: string;
    subject: string;
    text: string;
    html?: string;
  }): Promise<unknown>;
};

export type AdminAuthEnv = {
  RATE_LIMIT: AdminKV;
  RATE_LIMIT_SALT: string;
  EMAIL: AdminEmail;
  CONTACT_FROM: string;
};

export const ADMIN_EMAIL = "universpk1@gmail.com";
const OTP_TTL = 300;
const SESSION_TTL = 8 * 60 * 60;
const MAX_OTP_ATTEMPTS = 5;
const COOKIE = "__Host-universpk_admin";

function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers },
  });
}

function parseBody(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function randomHex(bytes: number): string {
  const value = new Uint8Array(bytes);
  crypto.getRandomValues(value);
  return Array.from(value, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function cookieValue(request: Request): string | null {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(COOKIE + "="));
  return match ? decodeURIComponent(match.slice(COOKIE.length + 1)) : null;
}

function sessionCookie(token: string, maxAge: number): string {
  return (
    COOKIE +
    "=" +
    encodeURIComponent(token) +
    "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" +
    maxAge
  );
}

function originAllowed(request: Request): boolean {
  return request.headers.get("origin") === "https://admin.universpk.com";
}

async function rateLimit(
  env: AdminAuthEnv,
  key: string,
  limit: number,
  ttl: number,
): Promise<boolean> {
  const current = Number.parseInt((await env.RATE_LIMIT.get(key)) ?? "0", 10);
  if (Number.isFinite(current) && current >= limit) return false;
  await env.RATE_LIMIT.put(key, String((Number.isFinite(current) ? current : 0) + 1), {
    expirationTtl: ttl,
  });
  return true;
}

export async function readAdminSession(
  request: Request,
  env: AdminAuthEnv,
): Promise<{ email: string } | null> {
  const token = cookieValue(request);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const email = await env.RATE_LIMIT.get("admin:session:" + (await sha256(token)));
  return email === ADMIN_EMAIL ? { email } : null;
}

export async function handleAdminAuth(
  request: Request,
  env: AdminAuthEnv,
): Promise<Response | null> {
  const path = new URL(request.url).pathname.replace(/\/$/, "");
  const method = request.method.toUpperCase();

  if (path === "/admin/api/auth/session" && method === "GET") {
    const session = await readAdminSession(request, env);
    return json({ authenticated: Boolean(session), email: session?.email ?? null });
  }

  if (path === "/admin/api/auth/request" && method === "POST") {
    if (!originAllowed(request)) return json({ error: "Origine non autorisée." }, 403);
    const body = parseBody(await request.json().catch(() => null));
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
    const ipHash = await sha256(ip + ":" + env.RATE_LIMIT_SALT);
    const permitted = await rateLimit(env, "admin:request:ip:" + ipHash, 5, 900);
    if (email === ADMIN_EMAIL && permitted) {
      const cooldown = await env.RATE_LIMIT.get("admin:request:cooldown");
      if (!cooldown) {
        const code = String(crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000).padStart(
          6,
          "0",
        );
        const record = {
          hash: await sha256(email + ":" + code + ":" + env.RATE_LIMIT_SALT),
          attempts: 0,
          createdAt: Date.now(),
        };
        await env.RATE_LIMIT.put("admin:otp", JSON.stringify(record), { expirationTtl: OTP_TTL });
        await env.RATE_LIMIT.put("admin:request:cooldown", "1", { expirationTtl: 60 });
        try {
          const html = [
            '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>',
            '<body style="margin:0;padding:32px 16px;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#172033">',
            '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden">',
            '<tr><td style="padding:28px 32px;background:#142b4a;color:#fff"><div style="font-size:13px;letter-spacing:1.5px;font-weight:700">UNIVERS PK</div><div style="font-size:24px;font-weight:700;margin-top:12px">Code de connexion</div><div style="font-size:14px;margin-top:8px;color:#dbe5f1">Accès sécurisé à votre espace d’administration</div></td></tr>',
            '<tr><td style="padding:32px"><p style="font-size:15px;line-height:1.7">Bonjour,</p><p style="font-size:15px;line-height:1.7">Utilisez le code ci-dessous pour vous connecter :</p>',
            '<div style="padding:22px 16px;background:#f1f5f9;border:1px solid #dce4ee;border-radius:12px;text-align:center"><div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#64748b;font-weight:700;margin-bottom:10px">Votre code à usage unique</div><div style="font-size:34px;line-height:1.3;font-weight:700;letter-spacing:9px;color:#142b4a">' + code + '</div></div>',
            '<p style="font-size:14px;line-height:1.7;color:#475569;margin-top:22px"><strong>Validité :</strong> 5 minutes. Ce code ne peut être utilisé qu’une seule fois.</p><p style="font-size:13px;line-height:1.7;color:#64748b">Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail. Ne communiquez ce code à personne.</p></td></tr>',
            '<tr><td style="padding:18px 32px;background:#f8fafc;border-top:1px solid #e8edf3;font-size:12px;color:#94a3b8">© Univers PK — Message automatique, merci de ne pas répondre.</td></tr></table></body></html>',
          ].join("");
          await env.EMAIL.send({
            to: ADMIN_EMAIL,
            from: env.CONTACT_FROM,
            subject: "Votre code de connexion — Univers PK",
            text:
              "Votre code de connexion à l’administration Univers PK : " +
              code +
              "\\n\\nCe code expire dans 5 minutes et ne peut être utilisé qu’une seule fois. Si vous n’êtes pas à l’origine de cette demande, ignorez ce message.",
            html,
          });
        } catch {
          await env.RATE_LIMIT.delete("admin:otp");
          await env.RATE_LIMIT.delete("admin:request:cooldown");
          return json({ error: "Impossible d’envoyer le code pour le moment." }, 502);
        }
      }
    }
    return json({
      ok: true,
      message: "Si cette adresse est autorisée, un code de connexion vient d’être envoyé.",
    });
  }

  if (path === "/admin/api/auth/verify" && method === "POST") {
    if (!originAllowed(request)) return json({ error: "Origine non autorisée." }, 403);
    const body = parseBody(await request.json().catch(() => null));
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body?.code === "string" ? body.code.trim() : "";
    if (email !== ADMIN_EMAIL || !/^\d{6}$/.test(code))
      return json({ error: "Code invalide ou expiré." }, 401);
    const raw = await env.RATE_LIMIT.get("admin:otp");
    if (!raw) return json({ error: "Code invalide ou expiré." }, 401);
    let record: { hash: string; attempts: number; createdAt: number };
    try {
      record = JSON.parse(raw) as typeof record;
    } catch {
      return json({ error: "Code invalide ou expiré." }, 401);
    }
    if (Date.now() - record.createdAt > OTP_TTL * 1000 || record.attempts >= MAX_OTP_ATTEMPTS) {
      await env.RATE_LIMIT.delete("admin:otp");
      return json({ error: "Code invalide ou expiré." }, 401);
    }
    const candidate = await sha256(email + ":" + code + ":" + env.RATE_LIMIT_SALT);
    if (candidate !== record.hash) {
      record.attempts += 1;
      const remaining = Math.max(1, OTP_TTL - Math.floor((Date.now() - record.createdAt) / 1000));
      if (record.attempts >= MAX_OTP_ATTEMPTS) await env.RATE_LIMIT.delete("admin:otp");
      else
        await env.RATE_LIMIT.put("admin:otp", JSON.stringify(record), { expirationTtl: remaining });
      return json({ error: "Code invalide ou expiré." }, 401);
    }
    await env.RATE_LIMIT.delete("admin:otp");
    await env.RATE_LIMIT.delete("admin:request:cooldown");
    const token = randomHex(32);
    await env.RATE_LIMIT.put("admin:session:" + (await sha256(token)), ADMIN_EMAIL, {
      expirationTtl: SESSION_TTL,
    });
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(token, SESSION_TTL) });
  }

  if (path === "/admin/api/auth/logout" && method === "POST") {
    if (!originAllowed(request)) return json({ error: "Origine non autorisée." }, 403);
    const token = cookieValue(request);
    if (token && /^[a-f0-9]{64}$/.test(token))
      await env.RATE_LIMIT.delete("admin:session:" + (await sha256(token)));
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie("", 0) });
  }

  if (path.startsWith("/admin/api/auth/")) return json({ error: "Route introuvable." }, 404);
  return null;
}
