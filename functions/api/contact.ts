/**
 * Formulaire de contact — logique serveur appelée par le Worker vitrine-upk.
 *
 * Contrat : valider, limiter, transmettre. Aucun stockage, aucune base de données,
 * aucun contenu de message dans les journaux.
 */

import {
  HONEYPOT_FIELD,
  isHoneypotFilled,
  validateContact,
  type ContactErrors,
} from "../../src/lib/contact-validation";

export type KVNamespace = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
};

export type EmailMessage = {
  to: string;
  from: string;
  subject: string;
  text: string;
  replyTo?: string;
};

export type ContactEnv = {
  TURNSTILE_SECRET_KEY?: string;
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
  ALLOWED_ORIGINS?: string;
  RATE_LIMIT_SALT?: string;
  RATE_LIMIT?: KVNamespace;
  /** Binding natif Cloudflare (Worker uniquement : non disponible dans Pages Functions). */
  EMAIL?: { send(message: EmailMessage): Promise<void> };
  /** Fournisseur HTTP utilisé depuis Pages Functions : "resend" ou "brevo". */
  EMAIL_PROVIDER?: string;
  EMAIL_API_KEY?: string;
};

export type ContactDeps = {
  verifyTurnstile?: (token: string, ip: string | null, secret: string) => Promise<boolean>;
  sendEmail?: (env: ContactEnv, message: EmailMessage) => Promise<void>;
  now?: () => number;
};

const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_SECONDS = 3600;
const RATE_LIMIT_MAX = 5;
const DEFAULT_ORIGINS = [
  "https://www.universpk.com",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

function allowedOrigins(env: ContactEnv): string[] {
  const configured = (env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return configured.length > 0 ? configured : DEFAULT_ORIGINS;
}

function originAllowed(request: Request, env: ContactEnv): boolean {
  const origins = allowedOrigins(env);
  const origin = request.headers.get("origin");
  if (origin) return origins.includes(origin);
  const referer = request.headers.get("referer");
  if (!referer) return false;
  try {
    return origins.includes(new URL(referer).origin);
  } catch {
    return false;
  }
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function defaultVerifyTurnstile(
  token: string,
  ip: string | null,
  secret: string,
): Promise<boolean> {
  const body = new FormData();
  body.set("secret", secret);
  body.set("response", token);
  if (ip) body.set("remoteip", ip);

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });
  if (!response.ok) return false;
  const payload = (await response.json()) as { success?: boolean };
  return payload.success === true;
}

async function sendWithProvider(env: ContactEnv, message: EmailMessage): Promise<void> {
  const provider = env.EMAIL_PROVIDER?.trim().toLowerCase();
  const apiKey = env.EMAIL_API_KEY?.trim();
  if (!provider || !apiKey) throw new Error("email_provider_not_configured");

  if (provider === "resend") {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: message.from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        reply_to: message.replyTo,
      }),
    });
    if (!response.ok) throw new Error(`resend_${response.status}`);
    return;
  }

  if (provider === "brevo") {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { email: message.from },
        to: [{ email: message.to }],
        subject: message.subject,
        textContent: message.text,
        replyTo: message.replyTo ? { email: message.replyTo } : undefined,
      }),
    });
    if (!response.ok) throw new Error(`brevo_${response.status}`);
    return;
  }

  throw new Error("email_provider_unsupported");
}

async function defaultSendEmail(env: ContactEnv, message: EmailMessage): Promise<void> {
  if (env.EMAIL) {
    await env.EMAIL.send(message);
    return;
  }
  await sendWithProvider(env, message);
}

function isEmailConfigured(env: ContactEnv): boolean {
  if (env.EMAIL) return true;
  return Boolean(env.EMAIL_PROVIDER?.trim() && env.EMAIL_API_KEY?.trim());
}

async function checkRateLimit(
  request: Request,
  env: ContactEnv,
  now: number,
): Promise<"ok" | "limited" | "unavailable"> {
  if (!env.RATE_LIMIT || !env.RATE_LIMIT_SALT) return "unavailable";
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  const key = `rl:${await sha256Hex(`${ip}:${env.RATE_LIMIT_SALT}`)}`;
  const current = Number.parseInt((await env.RATE_LIMIT.get(key)) ?? "0", 10);
  if (Number.isFinite(current) && current >= RATE_LIMIT_MAX) return "limited";
  await env.RATE_LIMIT.put(key, String((Number.isFinite(current) ? current : 0) + 1), {
    expirationTtl: RATE_LIMIT_WINDOW_SECONDS,
  });
  void now;
  return "ok";
}

function buildMessage(
  to: string,
  from: string,
  input: {
    name: string;
    email: string;
    organization: string;
    subject: string;
    message: string;
  },
): EmailMessage {
  const lines = [
    "Nouveau message depuis le site vitrine Univers PK.",
    "",
    `Nom : ${input.name}`,
    `E-mail : ${input.email}`,
    `Organisation : ${input.organization || "non renseignée"}`,
    `Sujet : ${input.subject}`,
    "",
    "Message :",
    input.message,
  ];
  return {
    to,
    from,
    subject: `[Site Univers PK] ${input.subject}`,
    text: lines.join("\n"),
    replyTo: input.email,
  };
}

export async function handleContact(
  request: Request,
  env: ContactEnv,
  deps: ContactDeps = {},
): Promise<Response> {
  const startedAt = deps.now?.() ?? Date.now();
  const requestId = crypto.randomUUID();
  const verifyTurnstile = deps.verifyTurnstile ?? defaultVerifyTurnstile;
  const sendEmail = deps.sendEmail ?? defaultSendEmail;

  const respond = (response: Response): Response => {
    const elapsed = (deps.now?.() ?? Date.now()) - startedAt;
    console.log(
      JSON.stringify({ scope: "contact", requestId, status: response.status, durationMs: elapsed }),
    );
    return response;
  };

  if (request.method !== "POST") {
    return respond(json({ error: "method_not_allowed" }, 405));
  }

  if (!originAllowed(request, env)) {
    return respond(json({ error: "origin_not_allowed" }, 403));
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return respond(json({ error: "unsupported_media_type" }, 415));
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return respond(json({ error: "payload_too_large" }, 413));
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return respond(json({ error: "invalid_json" }, 400));
  }

  // Champ piège : on ne signale rien au robot et on n'envoie aucun e-mail.
  if (isHoneypotFilled(payload)) {
    return respond(json({ ok: true }, 200));
  }

  if (!env.TURNSTILE_SECRET_KEY) {
    return respond(json({ error: "service_unavailable" }, 503));
  }

  let rate: "ok" | "limited" | "unavailable";
  try {
    rate = await checkRateLimit(request, env, startedAt);
  } catch {
    // Une panne KV ne doit jamais désactiver silencieusement l'anti-abus.
    return respond(json({ error: "rate_limit_unavailable" }, 503));
  }
  if (rate === "unavailable") {
    // Échec fermé : ne jamais accepter un message si la protection anti-abus
    // n'est pas disponible ou si le binding KV / son sel manque.
    return respond(json({ error: "rate_limit_unavailable" }, 503));
  }
  if (rate === "limited") {
    return respond(json({ error: "rate_limited" }, 429));
  }

  const token =
    typeof payload === "object" && payload !== null
      ? (payload as Record<string, unknown>).turnstileToken
      : undefined;

  if (typeof token !== "string" || token.length === 0) {
    return respond(json({ error: "turnstile_required" }, 400));
  }

  const ip = request.headers.get("cf-connecting-ip");
  let verified = false;
  try {
    verified = await verifyTurnstile(token, ip, env.TURNSTILE_SECRET_KEY);
  } catch {
    return respond(json({ error: "verification_failed" }, 503));
  }
  if (!verified) {
    return respond(json({ error: "verification_failed" }, 403));
  }

  const result = validateContact(payload);
  if (!result.ok) {
    const fields: ContactErrors = result.errors;
    return respond(json({ error: "validation_failed", fields }, 400));
  }

  const to = env.CONTACT_TO?.trim();
  const from = env.CONTACT_FROM?.trim();
  if (!to || !from || !isEmailConfigured(env)) {
    return respond(json({ error: "service_unavailable" }, 503));
  }

  try {
    await sendEmail(env, buildMessage(to, from, result.value));
  } catch {
    return respond(json({ error: "delivery_failed" }, 502));
  }

  void HONEYPOT_FIELD;
  return respond(json({ ok: true }, 200));
}

type PagesContext = { request: Request; env: ContactEnv };

export const onRequestPost = async (context: PagesContext): Promise<Response> =>
  handleContact(context.request, context.env);

export const onRequest = async (context: PagesContext): Promise<Response> => {
  if (context.request.method !== "POST") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), {
      status: 405,
      headers: { "content-type": "application/json; charset=utf-8", allow: "POST" },
    });
  }
  return handleContact(context.request, context.env);
};
