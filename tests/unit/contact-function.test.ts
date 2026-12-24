// @vitest-environment node
import { describe, expect, it } from "vitest";
import { handleContact, type ContactEnv, type EmailMessage } from "../../functions/api/contact";

const VALID = {
  name: "Aminata Diallo",
  email: "aminata.diallo@example.com",
  organization: "",
  subject: "Demande d'information",
  message: "Bonjour, je souhaite en savoir plus sur la plateforme UPK et ses tarifs.",
  turnstileToken: "token-valide",
};

class MemoryKv {
  private readonly store = new Map<string, string>();
  async get(key: string): Promise<string | null> {
    return this.store.get(key) ?? null;
  }
  async put(key: string, value: string): Promise<void> {
    this.store.set(key, value);
  }
}

function makeEnv(overrides: Partial<ContactEnv> = {}): ContactEnv {
  return {
    TURNSTILE_SECRET_KEY: "secret",
    CONTACT_TO: "destinataire@example.com",
    CONTACT_FROM: "no-reply@universpk.com",
    RATE_LIMIT_SALT: "sel",
    RATE_LIMIT: new MemoryKv(),
    EMAIL: { send: async () => undefined },
    ...overrides,
  };
}

function makeRequest(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("https://www.universpk.com/api/contact", {
    method: "POST",
    headers: {
      origin: "https://www.universpk.com",
      "content-type": "application/json",
      "cf-connecting-ip": "203.0.113.10",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const verified = async () => true;

describe("handleContact", () => {
  it("transmet un message valide et ne renvoie le succès qu'après l'envoi", async () => {
    const sent: EmailMessage[] = [];
    const response = await handleContact(makeRequest(VALID), makeEnv(), {
      verifyTurnstile: verified,
      sendEmail: async (_env, message) => {
        sent.push(message);
      },
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe("destinataire@example.com");
    expect(sent[0]?.replyTo).toBe("aminata.diallo@example.com");
    expect(sent[0]?.subject).toBe("[Site Univers PK] Demande d'information");
    expect(sent[0]?.text).toContain("Aminata Diallo");
  });

  it("refuse une origine non autorisée", async () => {
    const response = await handleContact(
      makeRequest(VALID, { origin: "https://evil.example" }),
      makeEnv(),
      { verifyTurnstile: verified },
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "origin_not_allowed" });
  });

  it("refuse une requête sans origine ni référent", async () => {
    const request = new Request("https://www.universpk.com/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(VALID),
    });
    const response = await handleContact(request, makeEnv(), { verifyTurnstile: verified });
    expect(response.status).toBe(403);
  });

  it("ignore silencieusement un robot qui remplit le champ piège", async () => {
    let sentCount = 0;
    const response = await handleContact(
      makeRequest({ ...VALID, website: "https://spam.example" }),
      makeEnv(),
      {
        verifyTurnstile: verified,
        sendEmail: async () => {
          sentCount += 1;
        },
      },
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(sentCount).toBe(0);
  });

  it("exige un jeton Turnstile", async () => {
    const { turnstileToken: _token, ...withoutToken } = VALID;
    const response = await handleContact(makeRequest(withoutToken), makeEnv(), {
      verifyTurnstile: verified,
    });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "turnstile_required" });
  });

  it("refuse un jeton Turnstile invalide", async () => {
    const response = await handleContact(makeRequest(VALID), makeEnv(), {
      verifyTurnstile: async () => false,
    });
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "verification_failed" });
  });

  it("renvoie les erreurs de validation champ par champ", async () => {
    const response = await handleContact(
      makeRequest({ ...VALID, email: "invalide", message: "court" }),
      makeEnv(),
      { verifyTurnstile: verified },
    );
    expect(response.status).toBe(400);
    const body = (await response.json()) as { error: string; fields: Record<string, string> };
    expect(body.error).toBe("validation_failed");
    expect(Object.keys(body.fields).sort()).toEqual(["email", "message"]);
  });

  it("limite le nombre d'envois par fenêtre", async () => {
    const env = makeEnv();
    const deps = { verifyTurnstile: verified, sendEmail: async () => undefined };

    for (let index = 0; index < 5; index += 1) {
      const ok = await handleContact(makeRequest(VALID), env, deps);
      expect(ok.status).toBe(200);
    }

    const limited = await handleContact(makeRequest(VALID), env, deps);
    expect(limited.status).toBe(429);
    expect(await limited.json()).toEqual({ error: "rate_limited" });
  });

  it("refuse l'envoi si la limitation de fréquence est indisponible", async () => {
    const response = await handleContact(
      makeRequest(VALID),
      makeEnv({ RATE_LIMIT: undefined }),
      {
        verifyTurnstile: verified,
        sendEmail: async () => {
          throw new Error("aucun e-mail ne doit être envoyé");
        },
      },
    );
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "rate_limit_unavailable" });
  });

  it("échoue fermé si le service KV tombe en panne", async () => {
    const unavailableKv = {
      get: async () => {
        throw new Error("KV indisponible");
      },
      put: async () => undefined,
    };
    const response = await handleContact(
      makeRequest(VALID),
      makeEnv({ RATE_LIMIT: unavailableKv }),
      { verifyTurnstile: verified },
    );
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "rate_limit_unavailable" });
  });

  it("ne renvoie jamais un succès si l'envoi échoue", async () => {
    const response = await handleContact(makeRequest(VALID), makeEnv(), {
      verifyTurnstile: verified,
      sendEmail: async () => {
        throw new Error("SMTP indisponible");
      },
    });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "delivery_failed" });
  });

  it("échoue proprement si la configuration d'envoi est absente", async () => {
    const response = await handleContact(makeRequest(VALID), makeEnv({ EMAIL: undefined }), {
      verifyTurnstile: verified,
    });
    expect(response.status).toBe(503);
  });

  it("refuse un corps non JSON", async () => {
    const response = await handleContact(
      makeRequest("pas du json", { "content-type": "text/plain" }),
      makeEnv(),
      { verifyTurnstile: verified },
    );
    expect(response.status).toBe(415);
  });

  it("refuse un corps trop volumineux", async () => {
    const response = await handleContact(
      makeRequest({ ...VALID, message: "a".repeat(20_000) }),
      makeEnv(),
      { verifyTurnstile: verified },
    );
    expect(response.status).toBe(413);
  });

  it("refuse une méthode autre que POST", async () => {
    const request = new Request("https://www.universpk.com/api/contact", {
      method: "GET",
      headers: { origin: "https://www.universpk.com" },
    });
    const response = await handleContact(request, makeEnv());
    expect(response.status).toBe(405);
  });
});

describe("handleContact — fournisseur HTTP", () => {
  it("transmet via Resend quand aucun binding e-mail n'est disponible", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ url: String(input), init: init ?? {} });
      return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
    }) as typeof fetch;

    try {
      const env = makeEnv({ EMAIL: undefined, EMAIL_PROVIDER: "resend", EMAIL_API_KEY: "cle-api" });
      const response = await handleContact(makeRequest(VALID), env, { verifyTurnstile: verified });
      expect(response.status).toBe(200);
      expect(calls).toHaveLength(1);
      expect(calls[0]?.url).toBe("https://api.resend.com/emails");
      const body = JSON.parse(String(calls[0]?.init.body)) as Record<string, unknown>;
      expect(body.to).toEqual(["destinataire@example.com"]);
      expect(body.reply_to).toBe("aminata.diallo@example.com");
      expect(body.text).toContain("Aminata Diallo");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("renvoie 502 quand le fournisseur rejette l'envoi", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => new Response("refus", { status: 401 })) as typeof fetch;
    try {
      const env = makeEnv({ EMAIL: undefined, EMAIL_PROVIDER: "brevo", EMAIL_API_KEY: "cle-api" });
      const response = await handleContact(makeRequest(VALID), env, { verifyTurnstile: verified });
      expect(response.status).toBe(502);
      expect(await response.json()).toEqual({ error: "delivery_failed" });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("renvoie 502 quand le fournisseur configuré est inconnu", async () => {
    const env = makeEnv({ EMAIL: undefined, EMAIL_PROVIDER: "inconnu", EMAIL_API_KEY: "cle-api" });
    const response = await handleContact(makeRequest(VALID), env, { verifyTurnstile: verified });
    expect(response.status).toBe(502);
  });
});
