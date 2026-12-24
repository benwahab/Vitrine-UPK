import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { path: "/", heading: /Le numérique qui rapproche les opportunités/ },
  { path: "/a-propos", heading: /Rapprocher les personnes/ },
  { path: "/activites", heading: /Ce que nous faisons concrètement/ },
  { path: "/solutions", heading: /UPK, la plateforme de découverte locale/ },
  { path: "/realisations", heading: /Nos projets/ },
  { path: "/actualites", heading: /Les nouvelles d'Univers PK/ },
  { path: "/contact", heading: /Écrire à Univers PK/ },
];

test(
  "l'accueil présente l'entreprise et un appel au contact",
  async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Le numérique qui rapproche les opportunités",
    );
    await expect(
      page.getByRole("link", { name: "Nous contacter" }).first(),
    ).toBeVisible();
  },
);

for (const item of pages) {
  test(
    `la page ${item.path} affiche son titre et une canonique www`,
    async ({ page }) => {
      await page.goto(item.path);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        item.heading,
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://www.universpk.com${item.path === "/" ? "/" : item.path}`,
      );
    },
  );
}

test(
  "la navigation principale mène à chaque page",
  async ({ page, isMobile }) => {
    test.skip(isMobile, "Le menu mobile est testé séparément.");
    await page.goto("/");
    for (const label of [
      "À propos",
      "Nos activités",
      "Nos solutions",
      "Réalisations",
      "Contact",
    ]) {
      await page
        .getByRole("navigation", { name: "Navigation principale" })
        .getByRole("link", { name: label })
        .click();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  },
);

test(
  "le menu mobile s'ouvre et permet de naviguer",
  async ({ page, isMobile }) => {
    test.skip(!isMobile, "Réservé au profil mobile.");
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Ouvrir le menu" });
    await toggle.click();
    await expect(
      page.getByRole("navigation", { name: "Navigation mobile" }),
    ).toBeVisible();
    await page
      .getByRole("navigation", { name: "Navigation mobile" })
      .getByRole("link", { name: "Contact" })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Écrire à Univers PK",
    );
  },
);

test("une adresse inconnue affiche la page 404", async ({ page }) => {
  const response = await page.goto("/page-inexistante");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Page introuvable",
  );
});

test(
  "le formulaire signale les champs invalides avant tout envoi",
  async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Envoyer le message" }).click();
    await expect(page.getByRole("alert")).toContainText(
      "Le message n'a pas été envoyé",
    );
    await expect(page.locator("#name")).toHaveAttribute("aria-invalid", "true");

    await page.locator("#name").fill("Aminata Diallo");
    await page.locator("#email").fill("aminata@exemple");
    await page.locator("#subject").fill("Demande d'information");
    await page
      .locator("#message")
      .fill("Bonjour, je souhaite en savoir plus sur la plateforme.");
    await page.getByRole("button", { name: "Envoyer le message" }).click();
    await expect(page.locator("#email-error")).toContainText(
      "n'est pas valide",
    );
  },
);

test("accessibilité de l’accueil et du contact", async ({ page }) => {
  for (const path of ["/", "/contact"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations, `violations sur ${path}`).toEqual([]);
  }
});

test("le thème sombre applique sa palette réelle", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("upk-theme", "dark"));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const darkBackground = await page
    .locator("body")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(darkBackground).toBe("rgb(11, 11, 12)");

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("le bouton bascule le thème et mémorise le choix", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("upk-theme"));
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Activer le thème sombre" });
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(11, 11, 12)",
  );
  await expect(
    page.getByRole("button", { name: "Activer le thème clair" }),
  ).toBeVisible();

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(11, 11, 12)",
  );
});
