import { Link } from "react-router";
import { Container } from "~/components/container";
import { APP_URL, contact, nav, site, socials } from "~/content/site";
import { useI18n } from "~/lib/i18n";

export function Footer() {
  const year = new Date().getFullYear();
  const { t } = useI18n();
  const navLabel = (to: string) =>
    ({
      "/": t("home"),
      "/a-propos": t("about"),
      "/activites": t("activities"),
      "/solutions": t("solutions"),
      "/realisations": t("projects"),
      "/actualites": t("news"),
      "/contact": t("contact"),
    })[to] ?? to;

  return (
    <footer className="relative mt-24 border-t border-hairline">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 0%, color-mix(in srgb, var(--upk-glow) 22%, transparent), transparent 72%)",
        }}
      />

      <Container className="relative grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <img
            src={site.logo.src}
            alt={site.logo.alt}
            width={site.logo.width}
            height={site.logo.height}
            className="h-8 w-auto"
          />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-ink">
            {[
              site.tagline,
              "Univers PK conçoit, développe et exploite des produits et services numériques",
              "pour répondre aux besoins des entreprises, des organisations et des porteurs de projets.",
            ].join(" ")}
          </p>
          {socials.length > 0 ? (
            <ul className="mt-6 flex gap-3">
              {socials.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    className="text-sm text-ink transition-colors hover:text-brand-text"
                    rel="noreferrer"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <nav aria-label={t("siteMap")}>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-ink">
            {t("siteMap")}
          </h2>
          <ul className="mt-5 space-y-2.5 text-sm">
            {nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-ink transition-colors hover:text-brand-text"
                >
                  {navLabel(item.to)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-ink">
            {t("contact")}
          </h2>
          <ul className="mt-5 space-y-2.5 text-sm">
            {contact.email.value ? (
              <li>
                <a
                  href={`mailto:${contact.email.value}`}
                  className="text-ink transition-colors hover:text-brand-text"
                >
                  {contact.email.value}
                </a>
              </li>
            ) : null}
            {contact.phone.value ? (
              <li>
                <a
                  href={`tel:${contact.phone.value.replace(/\s+/g, "")}`}
                  className="text-ink transition-colors hover:text-brand-text"
                >
                  {contact.phone.value}
                </a>
              </li>
            ) : null}
            {contact.address.value ? (
              <li className="text-muted-ink">{contact.address.value}</li>
            ) : null}
            <li>
              <Link
                to="/contact"
                className="text-ink transition-colors hover:text-brand-text"
              >
                {t("contact")}
              </Link>
            </li>
            <li>
              <a
                href={APP_URL}
                className="text-ink transition-colors hover:text-brand-text"
                rel="noreferrer"
              >
                {t("appLink")}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-ink">
            {t("legalInfo")}
          </h2>
          <ul className="mt-5 space-y-2.5 text-sm">
            <li>
              <Link
                to="/mentions-legales"
                className="text-ink transition-colors hover:text-brand-text"
              >
                {t("legal")}
              </Link>
            </li>
            <li>
              <Link
                to="/confidentialite"
                className="text-ink transition-colors hover:text-brand-text"
              >
                {t("privacy")}
              </Link>
            </li>
          </ul>
        </div>
      </Container>

      <div className="relative border-t border-hairline">
        <Container className="flex flex-col gap-2 py-6 text-xs text-muted-ink sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. {t("rights")}
          </p>
          <p>{t("appAvailable")}</p>
        </Container>
      </div>
    </footer>
  );
}
