import { describe, expect, it } from "vitest";
import { withPageCsp } from "../../src/lib/csp";

const policy = "default-src 'self'; script-src 'self' https://challenges.cloudflare.com";

describe("politique de sécurité par page", () => {
  it("ajoute l'empreinte des scripts inline de la page", async () => {
    const response = await withPageCsp(
      new Response('<script>a()</script><script src="/b.js"></script>', {
        headers: { "content-type": "text/html", "content-security-policy": policy },
      }),
    );
    const header = response.headers.get("content-security-policy") ?? "";
    expect(header.match(/sha256-/g)).toHaveLength(1);
    expect(await response.text()).toContain("<script>a()</script>");
  });

  it("ne remplace pas la politique mémorisée lors d'un 304", async () => {
    const response = await withPageCsp(
      new Response(null, { status: 304, headers: { "content-security-policy": policy } }),
    );
    expect(response.headers.has("content-security-policy")).toBe(false);
  });
});
