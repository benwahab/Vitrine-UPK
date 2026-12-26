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

  it("sert le tableau de bord à la racine de admin.universpk.com", async () => {
    let servedPath = "";
    const assetResponse = new Response("administration");
    const fetchAssets = vi.fn(async (assetRequest: Request) => {
      servedPath = new URL(assetRequest.url).pathname;
      return assetResponse;
    });
    const response = await worker.fetch(new Request("https://admin.universpk.com/"), {
      ASSETS: { fetch: fetchAssets },
    } as never);
    expect(response).toBe(assetResponse);
    expect(servedPath).toBe("/_admin/");
  });

  it.each([
    "https://admin.universpk.com/admin",
    "https://admin.universpk.com/a-propos",
    "https://www.universpk.com/_admin/",
  ])("répond 404 pour %s", async (address) => {
    const response = await worker.fetch(new Request(address), {} as never);
    expect(response.status).toBe(404);
  });

  const database = (first: () => Promise<unknown>) => ({
    prepare: () => ({ bind: () => ({ first }) }),
  });

  it.each(["/", "/a-propos", "/contact/", "/api/contact"])(
    "affiche la maintenance sur %s",
    async (path) => {
      const response = await worker.fetch(new Request("https://www.universpk.com" + path), {
        ASSETS: { fetch: vi.fn() },
        CONTENT_DB: database(async () => ({ value_json: "true" })),
      } as never);
      expect(response.status).toBe(503);
      expect(response.headers.get("retry-after")).toBe("3600");
    },
  );

  it("affiche le modèle Circuit dans la langue demandée, avec le lien vers l'application", async () => {
    const response = await worker.fetch(new Request("https://www.universpk.com/?lang=ar"), {
      ASSETS: { fetch: vi.fn() },
      CONTENT_DB: database(async () => ({ value_json: "true" })),
    } as never);
    const html = await response.text();
    expect(html).toContain('<html lang="ar" dir="rtl">');
    expect(html).toContain('class="cta" href="https://universpk.com"');
  });

  it("garde les pages en ligne si la base est indisponible", async () => {
    const response = await worker.fetch(new Request("https://www.universpk.com/a-propos"), {
      ASSETS: { fetch: vi.fn(async () => new Response("page")) },
      CONTENT_DB: database(async () => Promise.reject(new Error("D1"))),
    } as never);
    expect(response.status).toBe(200);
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
