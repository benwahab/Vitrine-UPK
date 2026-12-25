import { describe, expect, it, vi } from "vitest";
import {
  ADMIN_EMAIL,
  handleAdminAuth,
  readAdminSession,
  type AdminAuthEnv,
} from "../../functions/api/admin-auth";

function setup() {
  const values = new Map<string, string>();
  const send = vi.fn(
    async (message: { to: string; from: string; subject: string; text: string }) => {
      void message;
    },
  );
  const env: AdminAuthEnv = {
    RATE_LIMIT: {
      get: async (key) => values.get(key) ?? null,
      put: async (key, value) => {
        values.set(key, value);
      },
      delete: async (key) => {
        values.delete(key);
      },
    },
    RATE_LIMIT_SALT: "test-secret-salt",
    EMAIL: { send },
    CONTACT_FROM: "contact@universpk.com",
  };
  return { env, values, send };
}

function post(path: string, body: unknown, cookie?: string, origin = "https://admin.universpk.com") {
  return new Request("https://admin.universpk.com" + path, {
    method: "POST",
    headers: {
      origin,
      "content-type": "application/json",
      "cf-connecting-ip": "192.0.2.10",
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify(body),
  });
}

describe("authentification administrateur par code e-mail", () => {
  it("envoie un code uniquement à l'adresse autorisée et crée une session à usage unique", async () => {
    const { env, send } = setup();
    const requested = await handleAdminAuth(
      post("/admin/api/auth/request", { email: ADMIN_EMAIL }),
      env,
    );
    expect(requested?.status).toBe(200);
    expect(send).toHaveBeenCalledOnce();
    expect(send.mock.calls[0]?.[0].to).toBe(ADMIN_EMAIL);
    const emailText = send.mock.calls[0]?.[0].text ?? "";
    const code = emailText.match(/\b\d{6}\b/)?.[0];
    expect(code).toBeTruthy();

    const verified = await handleAdminAuth(
      post("/admin/api/auth/verify", { email: ADMIN_EMAIL, code }),
      env,
    );
    expect(verified?.status).toBe(200);
    const cookie = verified?.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    const token = cookie.match(/__Host-universpk_admin=([^;]+)/)?.[1];
    expect(token).toBeTruthy();
    const sessionRequest = new Request("https://admin.universpk.com/admin/api/auth/session", {
      headers: { cookie: "__Host-universpk_admin=" + token },
    });
    expect(await readAdminSession(sessionRequest, env)).toEqual({ email: ADMIN_EMAIL });

    const replay = await handleAdminAuth(
      post("/admin/api/auth/verify", { email: ADMIN_EMAIL, code }),
      env,
    );
    expect(replay?.status).toBe(401);
  });

  it("refuse les requêtes OTP provenant de l'ancien hôte public", async () => {
    const { env, send } = setup();
    const response = await handleAdminAuth(
      post(
        "/admin/api/auth/request",
        { email: ADMIN_EMAIL },
        undefined,
        "https://www.universpk.com",
      ),
      env,
    );
    expect(response?.status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });

  it("ne révèle pas si une adresse est autorisée", async () => {
    const { env, send } = setup();
    const response = await handleAdminAuth(
      post("/admin/api/auth/request", { email: "intrus@example.com" }),
      env,
    );
    expect(response?.status).toBe(200);
    expect(await response?.json()).toMatchObject({ ok: true });
    expect(send).not.toHaveBeenCalled();
  });

  it("refuse un code incorrect", async () => {
    const { env } = setup();
    await handleAdminAuth(post("/admin/api/auth/request", { email: ADMIN_EMAIL }), env);
    const response = await handleAdminAuth(
      post("/admin/api/auth/verify", { email: ADMIN_EMAIL, code: "000000" }),
      env,
    );
    expect(response?.status).toBe(401);
  });
});
