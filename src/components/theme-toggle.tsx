import { useTr } from "~/lib/i18n";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function ThemeToggle() {
  const tr = useTr();
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(currentTheme());
  }, []);

  function toggle() {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem("upk-theme", next);
    } catch {
      // stockage indisponible : le thème reste appliqué pour la page courante
    }
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isDark}
      aria-label={tr(isDark ? "Activer le thème clair" : "Activer le thème sombre")}
      title={tr(isDark ? "Thème clair" : "Thème sombre")}
      className="inline-flex size-9 items-center justify-center rounded-full border border-hairline text-muted-ink transition-colors hover:bg-hairline/60 hover:text-ink"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-[1.05rem]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        {isDark ? (
          <circle cx="12" cy="12" r="4.2" />
        ) : (
          <path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.7 8.7 0 1 0 10.7 10.7Z" />
        )}
      </svg>
    </button>
  );
}
