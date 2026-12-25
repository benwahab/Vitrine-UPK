import { describe, expect, it, vi } from "vitest";
import worker from "../../src/worker";

describe("Worker Vitrine-UPK", () => {
  it("sert les routes statiques via le binding ASSETS", async () => {
    const assetResponse = new Response("page vitrine", { status: 200 });
    const fetchAssets = vi.fn(async () => assetResponse);
    const response = await worker.fetch(new Request("https://www.universpk.com/a-propos"), {
      ASSETS: { fetch: fetchAssets },
      CONTENT_DB: { prepare: () => ({ bind: () => ({ first: vi.fn().mockResolvedValue(null) }) }) },
    } as never);

    expect(response).toBe(assetResponse);
    expect(fetchAssets).toHaveBeenCalledOnce();
  });

  it("route l'API contact vers le gestionnaire serveur", async () => {
    const request = new Request("https://www.universpk.com/api/contact", {
      method: "POST",
      headers: {
        origin: "https://www.universpk.com",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        name: "Aminata Diallo",
        email: "aminata.diallo@example.com",
        subject: "Demande",
        message: "Bonjour, je souhaite obtenir des informations.",
        turnstileToken: "token",
      }),
    });
    const response = await worker.fetch(request, {
      ASSETS: { fetch: vi.fn() },
      CONTENT_DB: { prepare: () => ({ bind: () => ({ first: vi.fn().mockResolvedValue(null) }) }) },
      TURNSTILE_SECRET_KEY: "secret",
      RATE_LIMIT_SALT: "sel",
      CONTACT_TO: "universpk1@gmail.com",
      CONTACT_FROM: "contact@universpk.com",
      EMAIL: { send: vi.fn() },
    } as never);

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "rate_limit_unavailable" });
  });
});
