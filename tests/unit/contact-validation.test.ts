import { describe, expect, it } from "vitest";
import {
  HONEYPOT_FIELD,
  isHoneypotFilled,
  LIMITS,
  validateContact,
} from "~/lib/contact-validation";

const valid = {
  name: "Aminata Diallo",
  email: "aminata.diallo@example.com",
  organization: "Boutique Sahel",
  subject: "Demande d'information",
  message: "Bonjour, je souhaite en savoir plus sur la plateforme UPK et ses tarifs.",
};

describe("validateContact", () => {
  it("accepte un message valide et normalise les espaces", () => {
    const result = validateContact({ ...valid, name: "  Aminata Diallo  " });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.name).toBe("Aminata Diallo");
    expect(result.value.email).toBe("aminata.diallo@example.com");
  });

  it("refuse un formulaire vide et signale les champs obligatoires", () => {
    const result = validateContact({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["email", "message", "name", "subject"]);
    expect(result.errors.name).toMatch(/obligatoire/);
  });

  it("refuse une adresse e-mail invalide", () => {
    const result = validateContact({ ...valid, email: "aminata@exemple" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.email).toMatch(/n'est pas valide/);
  });

  it("refuse une adresse e-mail contenant un saut de ligne (injection d'en-tête)", () => {
    const result = validateContact({ ...valid, email: "a@example.com\r\nBcc: x@example.com" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.email).toBeDefined();
  });

  it("refuse un nom sur plusieurs lignes", () => {
    const result = validateContact({ ...valid, name: "Aminata\nDiallo" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.name).toMatch(/une seule ligne/);
  });

  it("refuse un message trop court", () => {
    const result = validateContact({ ...valid, message: "Bonjour" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.message).toMatch(new RegExp(String(LIMITS.message.min)));
  });

  it("refuse un message trop long", () => {
    const result = validateContact({ ...valid, message: "a".repeat(LIMITS.message.max + 1) });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.message).toMatch(new RegExp(String(LIMITS.message.max)));
  });

  it("refuse les caractères de contrôle", () => {
    const result = validateContact({ ...valid, subject: "Sujet\u0000invalide" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.subject).toMatch(/caractères non autorisés/);
  });

  it("accepte une organisation absente", () => {
    const { organization: _organization, ...withoutOrganization } = valid;
    const result = validateContact(withoutOrganization);
    expect(result.ok).toBe(true);
  });

  it("détecte un champ piège rempli", () => {
    expect(isHoneypotFilled({ [HONEYPOT_FIELD]: "https://spam.example" })).toBe(true);
    expect(isHoneypotFilled({ [HONEYPOT_FIELD]: "   " })).toBe(false);
    expect(isHoneypotFilled({})).toBe(false);
  });
});
