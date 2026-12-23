import { Link } from "react-router";
import { Container } from "~/components/container";
import { APP_URL, contact, nav, site, socials } from "~/content/site";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-8 border-t border-line bg-muted/60">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <img
            src={site.logo.src}
            alt={site.logo.alt}
            width={site.logo.width}
            height={site.logo.height}
            className="h-9 w-auto"
          />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-ink">{site.tagline}</p>
        </div>

        <nav aria-label="Plan du site">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
            Navigation
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {nav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-ink transition-colors hover:text-brand-text">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">Contact</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {contact.email.value ? (
              <li>
                <a
                  href={`mailto:${contact.email.value}`}
                  className="text-ink hover:text-brand-text"
                >
                  {contact.email.value}
                </a>
              </li>
            ) : null}
            {contact.phone.value ? (
              <li>
                <a
                  href={`tel:${contact.phone.value.replace(/\s+/g, "")}`}
                  className="text-ink hover:text-brand-text"
                >
                  {contact.phone.value}
                </a>
              </li>
            ) : null}
            {contact.address.value ? (
              <li className="text-muted-ink">{contact.address.value}</li>
            ) : null}
            <li>
              <a href={APP_URL} className="text-ink hover:text-brand-text">
                Accéder à l'application UPK
              </a>
            </li>
          </ul>
          {socials.length > 0 ? (
            <ul className="mt-4 flex gap-3">
              {socials.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    className="text-sm text-ink hover:text-brand-text"
                    rel="noreferrer"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
            Informations légales
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link to="/mentions-legales" className="text-ink hover:text-brand-text">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link to="/confidentialite" className="text-ink hover:text-brand-text">
                Politique de confidentialité
              </Link>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-line">
        <Container className="flex flex-col gap-2 py-6 text-xs text-muted-ink sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. Tous droits réservés.
          </p>
          <p>L'application UPK est disponible sur universpk.com.</p>
        </Container>
      </div>
    </footer>
  );
}
