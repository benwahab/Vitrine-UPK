import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  {
    path: "/",
    heading: /Nous concevons des solutions numériques qui font avancer vos projets/,
  },
  {
    path: "/a-propos",
    heading: /Une entreprise numérique qui transforme les idées en solutions concrètes/,
  },
  {
    path: "/activites",
    heading: /Les compétences pour faire aboutir vos projets numériques/,
  },
  { path: "/solutions", heading: /Un premier produit conçu et exploité par Univers PK/ },
  { path: "/realisations", heading: /Nos projets/ },
  { path: "/actualites", heading: /Les nouvelles d'Univers PK/ },
  { path: "/contact", heading: /Écrire à Univers PK/ },
];

test("l'accueil présente l'entreprise et un appel au contact", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Nous concevons des solutions numériques qui font avancer vos projets.",
  );
  await expect(page.getByRole("link", { name: "Nous contacter" }).first()).toBeVisible();
});

for (const item of pages) {
  test(`la page ${item.path} affiche son titre et une canonique www`, async ({ page }) => {
    await page.goto(item.path);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(item.heading);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://www.universpk.com${item.path === "/" ? "/" : item.path}`,
    );
  });
}

test("la navigation principale mène à chaque page", async ({ page, isMobile }) => {
  test.skip(isMobile, "Le menu mobile est testé séparément.");
  await page.goto("/");
  for (const label of ["À propos", "Nos expertises", "Nos solutions", "Réalisations", "Contact"]) {
    await page
      .getByRole("navigation", { name: "Navigation principale" })
      .getByRole("link", { name: label })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
});

test("le menu mobile s'ouvre et permet de naviguer", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Réservé au profil mobile.");
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Ouvrir le menu" });
  await toggle.click();
  await expect(page.getByRole("navigation", { name: "Navigation mobile" })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Navigation mobile" })
    .getByRole("link", { name: "Contact" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Écrire à Univers PK");
});

test("une adresse inconnue affiche la page 404", async ({ page }) => {
  const response = await page.goto("/page-inexistante");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Page introuvable");
});

test("le formulaire signale les champs invalides avant tout envoi", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Envoyer le message" }).click();
  await expect(page.getByRole("alert").first()).toContainText("Le message n'a pas été envoyé");
  await expect(page.locator("#name")).toHaveAttribute("aria-invalid", "true");

  await page.locator("#name").fill("Aminata Diallo");
  await page.locator("#email").fill("aminata@exemple");
  await page.locator("#subject").fill("Demande d'information");
  await page.locator("#message").fill("Bonjour, je souhaite en savoir plus sur la plateforme.");
  await page.getByRole("button", { name: "Envoyer le message" }).click();
  await expect(page.locator("#email-error")).toContainText("n'est pas valide");
});

test("accessibilité de l’accueil et du contact", async ({ page }) => {
  for (const path of ["/", "/contact"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations, `violations sur ${path}`).toEqual([]);
  }
});

test("le thème sombre est appliqué par défaut avec sa palette réelle", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const darkBackground = await page
    .locator("body")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(darkBackground).toBe("rgb(11, 11, 12)");
});

test("les deux thèmes restent accessibles", async ({ page }) => {
  for (const theme of ["dark", "light"] as const) {
    await page.goto("/");
    await page.evaluate((value) => {
      localStorage.setItem("upk-theme", value);
      document.documentElement.dataset.theme = value;
    }, theme);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations, `violations en thème ${theme}`).toEqual([]);
  }
});

test("le bouton bascule le thème et mémorise le choix", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Activer le thème clair" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.getByRole("button", { name: "Activer le thème sombre" })).toBeVisible();

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test.describe("mouvement", () => {
  test.use({ reducedMotion: "no-preference" });

  test("les blocs révélés au défilement deviennent visibles", async ({ page }) => {
    await page.goto("/");
    const card = page.locator(".reveal").nth(3);
    await card.scrollIntoViewIfNeeded();
    await expect
      .poll(async () => Number(await card.evaluate((el) => getComputedStyle(el).opacity)))
      .toBeGreaterThan(0.95);
  });

  test("le titre du héros arrive en fondu puis reste net", async ({ page }) => {
    await page.goto("/");
    const title = page.locator("h1");
    await expect
      .poll(async () => Number(await title.evaluate((el) => getComputedStyle(el).opacity)))
      .toBe(1);
    const filter = await title.evaluate((el) => getComputedStyle(el).filter);
    expect(["none", "blur(0px)"]).toContain(filter);
  });

  test("le mouvement est neutralisé quand l'utilisateur le refuse", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    const card = page.locator(".reveal").nth(3);
    await card.scrollIntoViewIfNeeded();
    expect(await card.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    await context.close();
  });
});


test("l’administration demande un code e-mail avant d’afficher le tableau de bord", async ({ page }) => {
  await page.route("**/admin/api/auth/session", (route) =>
    route.fulfill({ json: { authenticated: false, email: null } }),
  );
  await page.route("**/admin/api/auth/request", (route) =>
    route.fulfill({ json: { ok: true, message: "Un code vient d’être envoyé." } }),
  );
  await page.route("**/admin/api/auth/verify", (route) =>
    route.fulfill({ json: { ok: true } }),
  );
  await page.route("**/admin/api/content", (route) =>
    route.fulfill({ json: { pages: [], items: [], media: [], settings: [] } }),
  );

  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Accès à l’administration" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Administration de la vitrine" })).toHaveCount(0);
  await page.getByLabel("Adresse e-mail").fill("universpk1@gmail.com");
  await page.getByRole("button", { name: "Recevoir mon code" }).click();
  await expect(page.getByText("Un code vient d’être envoyé.")).toBeVisible();
  await page.getByLabel("Code de vérification").fill("123456");
  await page.getByRole("button", { name: "Vérifier le code" }).click();
  await expect(page.getByRole("heading", { name: "Administration de la vitrine" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Se déconnecter" })).toBeVisible();
});
