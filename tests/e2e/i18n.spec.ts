import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("le sélecteur passe en anglais puis en arabe, avec lecture de droite à gauche", async ({
  page,
}) => {
  await page.goto("/contact");
  await page.getByRole("combobox", { name: "Choisir la langue" }).selectOption("en");
  await expect(page).toHaveURL(/\/en\/contact/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Write to Univers PK");

  await page.getByRole("combobox", { name: "Choose language" }).selectOption("ar");
  await expect(page).toHaveURL(/\/ar\/contact/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("راسل");

  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(results.violations).toEqual([]);
});

test.describe("téléphone réglé en anglais", () => {
  test.use({ locale: "en-US", userAgent: "Mozilla/5.0 (Linux; Android 14) Mobile" });

  test("la première visite s'ouvre en anglais, puis le choix est respecté", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en\/?$/);
    await page.getByRole("combobox", { name: "Choose language" }).selectOption("fr");
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  });
});
