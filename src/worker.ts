import { withPageCsp } from "./lib/csp";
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
  const prefix = new URL(request.url).pathname.split("/")[1];
  const languages = (request.headers.get("accept-language") ?? "").toLowerCase();
  const preferred = languages.includes("ar") ? "ar" : languages.includes("en") ? "en" : "fr";
  const locale = prefix === "ar" || prefix === "en" ? prefix : preferred;
  const copy = {
    fr: {
      title: "Nous faisons une petite pause !",
      subtitle: "Notre application est temporairement en maintenance.",
      message:
        "Nous effectuons quelques améliorations afin de mieux vous accueillir. Merci de votre patience, nous revenons très bientôt.",
      link: "Accéder à notre application",
      note: "Merci de votre compréhension.",
    },
    en: {
      title: "We’ll be back shortly!",
      subtitle: "Our application is temporarily under maintenance.",
      message:
        "We’re making a few improvements to serve you better. Thank you for your patience — we’ll be back very soon.",
      link: "Open our application",
      note: "Thank you for your understanding.",
    },
    ar: {
      title: "نقوم باستراحة قصيرة!",
      subtitle: "تطبيقنا قيد الصيانة مؤقتًا.",
      message: "نجري بعض التحسينات لنقدم لكم تجربة أفضل. شكرًا لصبركم، سنعود قريبًا جدًا.",
      link: "الدخول إلى التطبيق",
      note: "شكرًا لتفهمكم.",
    },
  }[locale];
  const rtl = locale === "ar";
  const html = `<!doctype html>
<html lang="${locale}" dir="${rtl ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#f4b28e">
<title>${copy.title} — Univers PK</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:24px 16px;color:#202a35;font-family:Inter,Arial,sans-serif;text-align:center;position:relative;isolation:isolate;background:radial-gradient(ellipse at 12% 18%,rgba(255,211,163,.52),transparent 34%),radial-gradient(ellipse at 88% 82%,rgba(255,236,211,.55),transparent 36%),linear-gradient(135deg,#fbe5d4 0%,#f4b28e 48%,#e97854 100%)}
body:before,body:after{content:"";position:absolute;z-index:-1;border:1px solid rgba(255,255,255,.35);border-radius:999px;pointer-events:none}
body:before{width:520px;height:520px;top:-260px;right:-130px}
body:after{width:390px;height:390px;bottom:-220px;left:-100px}
main{width:min(100%,440px);margin:auto;padding:clamp(24px,6vw,32px);border:1px solid rgba(255,255,255,.82);border-radius:30px;background:rgba(255,255,255,.78);backdrop-filter:blur(24px);box-shadow:0 24px 80px rgba(112,54,34,.17),inset 0 1px 0 rgba(255,255,255,.9)}
.brand{display:flex;align-items:center;justify-content:center;margin:0 auto 28px}
.brand img{display:block;width:76px;height:76px;object-fit:contain;border-radius:20px}
.eyebrow{margin:0 0 12px;color:#c94728;font-size:11px;font-weight:900;letter-spacing:.22em;text-transform:uppercase}
h1{margin:0;color:#202a35;font-size:clamp(29px,6vw,36px);font-weight:900;line-height:1.12;letter-spacing:-.045em}
.subtitle{margin:18px 0 0;color:#202a35;font-size:16px;font-weight:800}
.message{max-width:360px;margin:12px auto 25px;color:#6e7884;font-size:13px;line-height:1.8}
a{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:49px;padding:0 20px;border-radius:12px;background:linear-gradient(135deg,#e66b43,#c94728);color:#fff;text-decoration:none;font-size:13px;font-weight:900;box-shadow:0 9px 22px rgba(201,71,40,.22);transition:filter .18s,transform .18s}
a:hover{filter:brightness(1.05);transform:translateY(-1px)}
.note{margin:18px 0 0;color:#6e7884;font-size:11px;line-height:1.6}
@media(max-width:380px){main{padding:22px 17px;border-radius:25px}h1{font-size:29px}}
@media(prefers-reduced-motion:reduce){a{transition:none}}
</style>
</head>
<body><main><div class="brand"><img src="https://universpk.com/upk-logo.png" alt="Logo de l’application"></div><p class="eyebrow">Univers PK</p><h1>${copy.title}</h1><p class="subtitle">${copy.subtitle}</p><p class="message">${copy.message}</p><a href="https://universpk.com/" target="_blank" rel="noopener noreferrer">${copy.link}<span aria-hidden="true">↗</span></a><p class="note">${copy.note}</p></main></body>
</html>`;
  return new Response(html, {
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
