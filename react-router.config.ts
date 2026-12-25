import type { Config } from "@react-router/dev/config";

export default {
  ssr: false,
  appDirectory: "src",
  prerender: [
    "/",
    "/a-propos",
    "/activites",
    "/solutions",
    "/realisations",
    "/actualites",
    "/contact",
    "/admin",
    "/mentions-legales",
    "/confidentialite",
    "/404",
  ],
} satisfies Config;
