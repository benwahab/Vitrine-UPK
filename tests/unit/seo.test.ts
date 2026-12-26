import { describe, expect, it } from "vitest";
import { buildSeo, pageTitle } from "~/lib/seo";

describe("SEO", () => {
  it("utilise le domaine www comme canonique", () => {
    const seo = buildSeo({ title: "À propos", description: "x", path: "/a-propos" });
    expect(seo.canonical).toBe("https://www.universpk.com/a-propos");
    expect(seo.robots).toBe("index,follow");
  });

  it("ne produit jamais de canonique sur l'apex", () => {
    const seo = buildSeo({ title: "Accueil", description: "x", path: "/" });
    expect(seo.canonical.startsWith("https://www.universpk.com")).toBe(true);
    expect(seo.canonical).not.toBe("https://universpk.com/");
  });

  it("marque les pages en attente comme non indexables", () => {
    const seo = buildSeo({
      title: "Mentions",
      description: "x",
      path: "/mentions-legales",
      noindex: true,
    });
    expect(seo.robots).toBe("noindex,nofollow");
  });

  it("compose un titre de page avec la marque", () => {
    expect(pageTitle("Contact")).toBe("Contact | Univers PK");
    expect(pageTitle("Univers PK")).toBe(
      "Univers PK — Le numérique qui rapproche les opportunités.",
    );
  });

  it("adapte canonique et titre à la langue", () => {
    const seo = buildSeo({ title: "Contact", description: "x", path: "/contact" }, "ar");
    expect(seo.canonical).toBe("https://www.universpk.com/ar/contact");
    expect(seo.title).toBe("اتصل بنا");
  });
});
