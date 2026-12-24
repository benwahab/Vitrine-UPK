import { useEffect, useId, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Container } from "~/components/container";
import { ThemeToggle } from "~/components/theme-toggle";
import { nav, site } from "~/content/site";
import { useI18n } from "~/lib/i18n";

export function Header() {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  const panelId = useId();
  const location = useLocation();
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

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/90 backdrop-blur">
      <Container className="flex h-[var(--upk-header-height)] items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3" aria-label={`${site.name} — accueil`}>
          <img
            src={site.logo.src}
            alt=""
            width={site.logo.width}
            height={site.logo.height}
            className="h-9 w-auto sm:h-10"
          />
          <span className="sr-only">{site.name}</span>
        </Link>

        <nav aria-label={t("navLabel")} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive ? "bg-brand/10 text-brand-text" : "text-muted-ink hover:text-ink"
                    }`
                  }
                >
                  {navLabel(item.to)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full border border-line text-ink lg:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? t("closeMenu") : t("openMenu")}
            onClick={() => setOpen((value) => !value)}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </Container>

      <div id={panelId} hidden={!open} className="border-t border-line bg-surface lg:hidden">
        <nav aria-label={t("mobileNavLabel")}>
          <ul className="flex flex-col px-5 py-3 sm:px-8">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-3 text-base font-medium ${
                      isActive ? "bg-brand/10 text-brand-text" : "text-ink"
                    }`
                  }
                >
                  {navLabel(item.to)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
