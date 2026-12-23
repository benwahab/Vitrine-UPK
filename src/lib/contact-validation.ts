/**
 * Validation du formulaire de contact, partagée par le navigateur et la fonction
 * serveur. Aucune dépendance externe : les règles sont explicites et testables.
 */

export type ContactField = "name" | "email" | "organization" | "subject" | "message";

export type ContactInput = {
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
};

export type ContactErrors = Partial<Record<ContactField, string>>;

export type ValidationResult =
  { ok: true; value: ContactInput } | { ok: false; errors: ContactErrors };

export const LIMITS = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  organization: { max: 120 },
  subject: { min: 3, max: 140 },
  message: { min: 20, max: 4000 },
} as const;

/** Champ piège : un humain le laisse vide, un robot le remplit. */
export const HONEYPOT_FIELD = "website";

// eslint-disable-next-line no-control-regex -- les caractères de contrôle sont précisément ce que l'on filtre.
const CONTROL_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const LINE_BREAKS = /[\r\n]/;
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function rejectUnsafe(value: string): string | null {
  if (CONTROL_CHARS.test(value)) return "Ce champ contient des caractères non autorisés.";
  return null;
}

function validateSingleLine(value: string, min: number, max: number, label: string): string | null {
  if (value.length === 0) return `${label} est obligatoire.`;
  if (value.length < min) return `${label} doit contenir au moins ${min} caractères.`;
  if (value.length > max) return `${label} ne doit pas dépasser ${max} caractères.`;
  if (LINE_BREAKS.test(value)) return `${label} doit tenir sur une seule ligne.`;
  return rejectUnsafe(value);
}

export function validateContact(input: unknown): ValidationResult {
  const source = (typeof input === "object" && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const name = asString(source.name).trim();
  const email = asString(source.email).trim();
  const organization = asString(source.organization).trim();
  const subject = asString(source.subject).trim();
  const message = asString(source.message).trim();

  const errors: ContactErrors = {};

  const nameError = validateSingleLine(name, LIMITS.name.min, LIMITS.name.max, "Le nom");
  if (nameError) errors.name = nameError;

  if (email.length === 0) {
    errors.email = "L'adresse e-mail est obligatoire.";
  } else if (email.length > LIMITS.email.max) {
    errors.email = `L'adresse e-mail ne doit pas dépasser ${LIMITS.email.max} caractères.`;
  } else if (LINE_BREAKS.test(email) || CONTROL_CHARS.test(email)) {
    errors.email = "L'adresse e-mail contient des caractères non autorisés.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "L'adresse e-mail n'est pas valide.";
  }

  if (organization.length > LIMITS.organization.max) {
    errors.organization = `L'organisation ne doit pas dépasser ${LIMITS.organization.max} caractères.`;
  } else {
    const organizationError = rejectUnsafe(organization);
    if (organizationError) errors.organization = organizationError;
  }

  const subjectError = validateSingleLine(
    subject,
    LIMITS.subject.min,
    LIMITS.subject.max,
    "Le sujet",
  );
  if (subjectError) errors.subject = subjectError;

  if (message.length === 0) {
    errors.message = "Le message est obligatoire.";
  } else if (message.length < LIMITS.message.min) {
    errors.message = `Le message doit contenir au moins ${LIMITS.message.min} caractères.`;
  } else if (message.length > LIMITS.message.max) {
    errors.message = `Le message ne doit pas dépasser ${LIMITS.message.max} caractères.`;
  } else {
    const messageError = rejectUnsafe(message);
    if (messageError) errors.message = messageError;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return { ok: true, value: { name, email, organization, subject, message } };
}

export function isHoneypotFilled(input: unknown): boolean {
  if (typeof input !== "object" || input === null) return false;
  const value = (input as Record<string, unknown>)[HONEYPOT_FIELD];
  return typeof value === "string" && value.trim().length > 0;
}
