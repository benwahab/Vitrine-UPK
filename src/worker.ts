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
  const languages = (request.headers.get("accept-language") ?? "").toLowerCase();
  const locale = languages.includes("ar") ? "ar" : languages.includes("en") ? "en" : "fr";
  const copy = {
    fr: {
      title: "Nous faisons une petite pause !",
      subtitle: "Notre site est temporairement en maintenance.",
      message: "Nous effectuons quelques améliorations afin de mieux vous accueillir. Merci de patienter, nous serons de retour très bientôt.",
      link: "Accéder à notre application",
      note: "L’application reste accessible pendant cette intervention.",
    },
    en: {
      title: "We’ll be back shortly!",
      subtitle: "Our website is temporarily under maintenance.",
      message: "We’re making a few improvements to serve you better. Thank you for your patience — we’ll be back very soon.",
      link: "Open our application",
      note: "The application remains available during this maintenance.",
    },
    ar: {
      title: "نقوم باستراحة قصيرة!",
      subtitle: "موقعنا قيد الصيانة مؤقتًا.",
      message: "نجري بعض التحسينات لنقدم لكم تجربة أفضل. شكرًا لصبركم، سنعود قريبًا جدًا.",
      link: "الدخول إلى التطبيق",
      note: "يظل التطبيق متاحًا أثناء أعمال الصيانة.",
    },
  }[locale];
  const rtl = locale === "ar";
  const html = `<!doctype html>
<html lang="${locale}" dir="${rtl ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#0b0b0c">
<title>${copy.title} — Univers PK</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:28px;background:radial-gradient(ellipse at 50% 0%,#282044 0%,#111019 42%,#0b0b0c 78%);color:#f7f5ff;font-family:Inter,Arial,sans-serif;text-align:center}
main{width:min(100%,620px);padding:clamp(28px,7vw,58px);border:1px solid rgba(190,165,255,.2);border-radius:28px;background:rgba(25,22,35,.82);box-shadow:0 24px 90px #0008}
.mark{width:76px;height:76px;margin:0 auto 28px;display:grid;place-items:center;border-radius:24px;background:linear-gradient(145deg,#8c69dc,#4b3289);font-size:34px;font-weight:800;box-shadow:0 12px 40px #7655c955}
.eyebrow{margin:0 0 12px;color:#bda7f3;font-size:12px;font-weight:800;letter-spacing:.2em;text-transform:uppercase}
h1{margin:0;font-size:clamp(30px,6vw,46px);line-height:1.12;letter-spacing:-.04em}
.subtitle{margin:18px 0 0;color:#e3dafa;font-size:18px;font-weight:650}
.message{max-width:470px;margin:14px auto 28px;color:#b9b3c8;font-size:15px;line-height:1.8}
a{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 22px;border-radius:14px;background:linear-gradient(110deg,#a78bfa,#8060d6);color:#160f27;text-decoration:none;font-size:14px;font-weight:800;transition:transform .2s,filter .2s}
a:hover{transform:translateY(-2px);filter:brightness(1.08)}.note{margin:18px 0 0;color:#918aa2;font-size:12px}
@media(prefers-reduced-motion:reduce){a{transition:none}}
</style>
</head>
<body><main><div class="mark" aria-hidden="true">PK</div><p class="eyebrow">Univers PK</p><h1>${copy.title}</h1><p class="subtitle">${copy.subtitle}</p><p class="message">${copy.message}</p><a href="https://universpk.com/" target="_blank" rel="noopener noreferrer">${copy.link} <span aria-hidden="true">↗</span></a><p class="note">${copy.note}</p></main></body>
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
  async fetch(request: Request, env: VitrineEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/admin")) {
      if (url.pathname.startsWith("/admin/api/")) return handleAdminApi(request, env);
      return env.ASSETS.fetch(request);
    }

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
      return new Response("Service temporarily unavailable", {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      });
    }

    if (url.pathname === "/api/public/content") return handlePublicContent(request, env);
    if (url.pathname === "/api/contact") return handleContact(request, env);
    if (url.pathname.startsWith("/media/")) return handlePublicMedia(request, env);

    return env.ASSETS.fetch(request);
  },
};

export default worker;
