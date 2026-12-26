import { useEffect, useId, useState } from "react";
import { useLocation } from "react-router";
import { LanguageSelect } from "~/components/language-select";
import { Link, NavLink } from "~/components/link";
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
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto w-full max-w-[var(--upk-container)]">
        <div className="nav-shell mx-auto flex w-full max-w-[64rem] items-center justify-between gap-2 py-2 pl-3 pr-2">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-full py-1 pr-2"
            aria-label={`${site.name} — ${t("home")}`}
          >
            <img
              src={site.logo.src}
              alt=""
              width={site.logo.width}
              height={site.logo.height}
              className="h-6 w-auto sm:h-7"
            />
            <span className="sr-only">{site.name}</span>
          </Link>

          <nav aria-label={t("navLabel")} className="hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {nav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    viewTransition
                    className={({ isActive }) =>
                      `inline-flex rounded-full px-3.5 py-2 text-[0.82rem] font-medium transition-colors ${
                        isActive
                          ? "bg-hairline text-ink"
                          : "text-muted-ink hover:bg-hairline/60 hover:text-ink"
                      }`
                    }
                  >
                    {navLabel(item.to)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5">
            <LanguageSelect />
            <ThemeToggle />
            <Link
              to="/contact"
              viewTransition
              className="hidden rounded-full bg-ink px-4 py-2 text-[0.82rem] font-semibold text-surface transition-opacity hover:opacity-90 sm:inline-flex"
            >
              {t("contact")}
            </Link>
            <button
              type="button"
              className="inline-flex size-9 items-center justify-center rounded-full border border-hairline text-ink transition-colors hover:bg-hairline/60 lg:hidden"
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
        </div>

        <div
          id={panelId}
          hidden={!open}
          className="mt-2 overflow-hidden rounded-3xl border border-hairline bg-surface/95 p-3 shadow-float backdrop-blur-xl lg:hidden"
        >
          <nav aria-label={t("mobileNavLabel")}>
            <ul className="flex flex-col gap-0.5">
              {nav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    viewTransition
                    className={({ isActive }) =>
                      `block rounded-2xl px-4 py-3 text-base font-medium transition-colors ${
                        isActive ? "bg-hairline text-ink" : "text-muted-ink hover:text-ink"
                      }`
                    }
                  >
                    {navLabel(item.to)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <Link
            to="/contact"
            className="mt-2 flex items-center justify-center rounded-2xl bg-action px-4 py-3 text-sm font-semibold text-action-ink"
          >
            {t("contact")}
          </Link>
        </div>
      </div>
    </header>
  );
}
