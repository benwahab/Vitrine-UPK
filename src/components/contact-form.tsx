import { useI18n, useTr } from "~/lib/i18n";
import { Link } from "~/components/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "~/components/button";
import { Field, fieldInputClass } from "~/components/form-field";
import { contact } from "~/content/site";
import {
  HONEYPOT_FIELD,
  LIMITS,
  validateContact,
  type ContactErrors,
  type ContactInput,
} from "~/lib/contact-validation";

type Status = "idle" | "submitting" | "success" | "error";

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const TURNSTILE_SITE_KEY = "0x4AAAAAAGfayMcjfgHyi06o";
const emptyForm: ContactInput & { [HONEYPOT_FIELD]: string } = {
  name: "",
  email: "",
  organization: "",
  subject: "",
  message: "",
  [HONEYPOT_FIELD]: "",
};

export function ContactForm() {
  const { locale } = useI18n();
  const tr = useTr();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReady, setTurnstileReady] = useState(false);
  const [turnstileFailed, setTurnstileFailed] = useState(false);
  const turnstileContainer = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const siteKey = TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey || !turnstileContainer.current) return;
    let widgetId: string | undefined;
    let cancelled = false;

    function render() {
      if (cancelled || !window.turnstile || !turnstileContainer.current) return;
      widgetId = window.turnstile.render(turnstileContainer.current, {
        sitekey: siteKey,
        theme: "auto",
        language: locale,
        callback: (token: string) => {
          setTurnstileToken(token);
          setTurnstileFailed(false);
        },
        "expired-callback": () => setTurnstileToken(null),
        "error-callback": () => {
          setTurnstileToken(null);
          setTurnstileFailed(true);
        },
      });
      setTurnstileReady(true);
    }

    if (window.turnstile) {
      render();
    } else {
      const existing = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SRC}"]`);
      const script = existing ?? document.createElement("script");
      script.src = TURNSTILE_SRC;
      script.async = true;
      script.addEventListener("load", render, { once: true });
      script.addEventListener(
        "error",
        () => {
          if (!cancelled) setTurnstileFailed(true);
        },
        { once: true },
      );
      if (!existing) document.head.appendChild(script);
      else if (existing.dataset.loaded === "true") render();
    }

    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [siteKey, locale]);

  function update(field: keyof typeof emptyForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (field !== HONEYPOT_FIELD) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function focusFirstError(nextErrors: ContactErrors) {
    const first = Object.keys(nextErrors)[0];
    if (!first) return;
    const element = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
    element?.focus();
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerMessage(null);

    const result = validateContact(form);
    if (!result.ok) {
      setErrors(result.errors);
      setStatus("error");
      focusFirstError(result.errors);
      return;
    }

    setErrors({});
    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...result.value,
          [HONEYPOT_FIELD]: form[HONEYPOT_FIELD],
          turnstileToken: turnstileToken ?? "",
        }),
      });

      if (response.ok) {
        setStatus("success");
        setForm(emptyForm);
        setTurnstileToken(null);
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        fields?: ContactErrors;
      } | null;

      if (response.status === 400 && payload?.fields) {
        setErrors(payload.fields);
        setStatus("error");
        focusFirstError(payload.fields);
        return;
      }

      setStatus("error");
      setServerMessage(
        response.status === 429
          ? "Trop de messages envoyés récemment. Merci de réessayer dans une heure."
          : "Le message n'a pas pu être transmis. Merci de réessayer dans quelques instants.",
      );
    } catch {
      setStatus("error");
      setServerMessage(
        "La connexion a échoué. Vérifiez votre réseau puis réessayez, ou écrivez-nous directement par e-mail.",
      );
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="rounded-2xl border border-success/30 bg-success/10 p-6 text-sm text-ink"
      >
        <h2 className="text-lg font-semibold">{tr("Message envoyé")}</h2>
        <p className="mt-2 text-muted-ink">
          {tr(
            "Votre message a bien été transmis à l'équipe Univers PK. Une réponse vous sera adressée à l'adresse indiquée.",
          )}
        </p>
        <button
          type="button"
          className="mt-4 text-sm font-semibold text-brand-text hover:underline"
          onClick={() => setStatus("idle")}
        >
          {tr("Envoyer un autre message")}
        </button>
      </div>
    );
  }

  const errorSummary = Object.entries(errors).filter(([, message]) => Boolean(message));

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
      {errorSummary.length > 0 ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-ink"
        >
          <p className="font-semibold">{tr("Le message n'a pas été envoyé.")}</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-muted-ink">
            {errorSummary.map(([field, message]) => (
              <li key={field}>{tr(message ?? "")}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {status === "error" && serverMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-ink"
        >
          <p>{tr(serverMessage)}</p>
          {contact.email.value ? (
            <p className="mt-2">
              {tr("Vous pouvez aussi écrire à")}{" "}
              <a
                className="font-semibold text-brand-text underline"
                href={`mailto:${contact.email.value}`}
              >
                {contact.email.value}
              </a>
              .
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Nom et prénom" required error={errors.name}>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={LIMITS.name.max}
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={fieldInputClass(Boolean(errors.name))}
          />
        </Field>

        <Field id="email" label="Adresse e-mail" required error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={LIMITS.email.max}
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={fieldInputClass(Boolean(errors.email))}
          />
        </Field>
      </div>

      <Field id="organization" label="Organisation ou entreprise" error={errors.organization}>
        <input
          id="organization"
          name="organization"
          type="text"
          autoComplete="organization"
          maxLength={LIMITS.organization.max}
          value={form.organization}
          onChange={(event) => update("organization", event.target.value)}
          className={fieldInputClass(Boolean(errors.organization))}
        />
      </Field>

      <Field id="subject" label="Sujet" required error={errors.subject}>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          maxLength={LIMITS.subject.max}
          value={form.subject}
          onChange={(event) => update("subject", event.target.value)}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? "subject-error" : undefined}
          className={fieldInputClass(Boolean(errors.subject))}
        />
      </Field>

      <Field
        id="message"
        label="Message"
        required
        error={errors.message}
        hint={`${LIMITS.message.min} à ${LIMITS.message.max} caractères.`}
      >
        <textarea
          id="message"
          name="message"
          required
          rows={7}
          maxLength={LIMITS.message.max}
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={`message-hint${errors.message ? " message-error" : ""}`}
          className={fieldInputClass(Boolean(errors.message))}
        />
      </Field>

      <div className="hidden" aria-hidden="true">
        <label htmlFor={HONEYPOT_FIELD}>{tr("Site web")}</label>
        <input
          id={HONEYPOT_FIELD}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form[HONEYPOT_FIELD]}
          onChange={(event) => update(HONEYPOT_FIELD, event.target.value)}
        />
      </div>

      {siteKey ? <div ref={turnstileContainer} /> : null}
      {turnstileFailed ? (
        <p role="alert" className="text-sm text-danger">
          {tr(
            "La vérification anti-robot n'a pas pu se charger. Vérifiez votre connexion et actualisez la page. Pour nous joindre entre-temps, écrivez directement à",
          )}{" "}
          <a className="font-semibold underline" href={`mailto:${contact.email.value}`}>
            {contact.email.value}
          </a>
          .
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <Button
          type="submit"
          disabled={status === "submitting" || (Boolean(siteKey) && !turnstileReady)}
        >
          {tr(status === "submitting" ? "Envoi en cours…" : "Envoyer le message")}
        </Button>
        <p className="text-xs text-muted-ink">
          {tr("Les champs marqués d'un")} <span aria-hidden="true">*</span>{" "}
          {tr("sont obligatoires.")}
        </p>
      </div>

      <p className="text-xs leading-relaxed text-muted-ink">
        {tr(
          "Les informations transmises servent uniquement à répondre à votre demande. Aucun message n'est enregistré sur ce site. Voir la",
        )}{" "}
        <Link to="/confidentialite" className="underline hover:text-brand-text">
          {tr("politique de confidentialité")}
        </Link>
        .
      </p>
    </form>
  );
}
