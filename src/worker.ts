import { withPageCsp } from "./lib/csp";
import { maintenanceHtml, type MaintenanceLocale } from "./lib/maintenance-page";
import { handleContact, type ContactEnv } from "../functions/api/contact";
import {
  handleAdminApi,
  handlePublicContent,
  handlePublicMedia,
  type AdminEnv,
} from "../functions/api/admin";

type StaticAssets = {
  fetch(request: Request): Promise<Response>;
};

type VitrineEnv = ContactEnv &
  AdminEnv & {
    ASSETS: StaticAssets;
  };

function maintenancePage(request: Request): Response {
  const url = new URL(request.url);
  const prefix = url.pathname.split("/")[1];
  const languages = (request.headers.get("accept-language") ?? "").toLowerCase();
  const preferred = languages.startsWith("ar") ? "ar" : languages.startsWith("en") ? "en" : "fr";
  const locale =
    [url.searchParams.get("lang"), prefix].find(
      (value) => value === "fr" || value === "en" || value === "ar",
    ) ?? preferred;
  return new Response(maintenanceHtml(locale as MaintenanceLocale), {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Retry-After": "3600",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  });
}

function notFound(): Response {
  return new Response("Not found", {
    status: 404,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

async function isMaintenanceEnabled(env: VitrineEnv): Promise<boolean> {
  const setting = await env.CONTENT_DB.prepare(
    "SELECT value_json FROM site_settings WHERE setting_key = ?",
  )
    .bind("maintenance_mode")
    .first<{ value_json: string }>();
  try {
    return JSON.parse(setting?.value_json ?? "false") === true;
  } catch {
    return false;
  }
}

/**
 * Worker autonome de Vitrine-UPK.
 * Les pages restent des assets statiques ; les API du formulaire et de
 * l'administration ainsi que les médias passent par ce Worker.
 */
const worker = {
  async route(request: Request, env: VitrineEnv): Promise<Response> {
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();

    if (hostname === "admin.universpk.com") {
      if (url.pathname === "/" && (request.method === "GET" || request.method === "HEAD")) {
        return env.ASSETS.fetch(new Request(new URL("/_admin/", url), request));
      }
      if (url.pathname.startsWith("/api/")) return handleAdminApi(request, env);
      if (url.pathname.startsWith("/media/")) return handlePublicMedia(request, env);
      if (
        url.pathname.startsWith("/assets/") ||
        url.pathname === "/favicon.ico" ||
        url.pathname === "/robots.txt"
      ) {
        return env.ASSETS.fetch(request);
      }
      return notFound();
    }

    // Le tableau de bord n'existe que sur admin.universpk.com.
    if (url.pathname === "/_admin" || url.pathname.startsWith("/_admin/")) return notFound();

    if (
      url.pathname.startsWith("/assets/") ||
      url.pathname.startsWith("/logo/") ||
      url.pathname === "/favicon.ico" ||
      url.pathname === "/robots.txt"
    ) {
      return env.ASSETS.fetch(request);
    }

    try {
      if (await isMaintenanceEnabled(env)) return maintenancePage(request);
    } catch {
      // Base indisponible : les pages statiques restent servies, les données répondent 503.
      if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/media/")) {
        return new Response("Service temporarily unavailable", {
          status: 503,
          headers: { "Cache-Control": "no-store" },
        });
      }
    }

    if (url.pathname === "/api/public/content") return handlePublicContent(request, env);
    if (url.pathname === "/api/contact") return handleContact(request, env);
    if (url.pathname.startsWith("/media/")) return handlePublicMedia(request, env);

    return env.ASSETS.fetch(request);
  },
};

export default {
  async fetch(request: Request, env: VitrineEnv): Promise<Response> {
    return withPageCsp(await worker.route(request, env));
  },
};
