import { Link } from "~/components/link";
import { useDocumentLanguage, useTr } from "~/lib/i18n";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import interFont from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import { SiteLayout } from "~/layouts/site-layout";
import appCss from "~/styles/app.css?url";

export const links: Route.LinksFunction = () => [
  { rel: "stylesheet", href: appCss },
  {
    rel: "preload",
    href: interFont,
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  },
  { rel: "icon", href: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
  { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const locale = useDocumentLanguage();
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0b0b0c" />
        <script src="/theme-init.js" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <SiteLayout>
      <Outlet />
    </SiteLayout>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const tr = useTr();
  let title = "Une erreur est survenue";
  let message = "Le contenu demandé n'a pas pu être affiché.";

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      title = "Page introuvable";
      message = "La page demandée n'existe pas ou a été déplacée.";
    } else {
      title = `Erreur ${error.status}`;
      message = "La page n'a pas pu être affichée.";
    }
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-text">
          {tr("Erreur")}
        </p>
        <h1 className="mt-3 text-3xl font-bold text-ink">{tr(title)}</h1>
        <p className="mt-4 text-muted-ink">{tr(message)}</p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-brand-ink"
        >
          {tr("Revenir à l'accueil")}
        </Link>
      </div>
    </SiteLayout>
  );
}
