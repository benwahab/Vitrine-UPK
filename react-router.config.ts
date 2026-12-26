import type { Config } from "@react-router/dev/config";

export default {
  ssr: false,
  appDirectory: "src",
  prerender: ["", "/en", "/ar"].flatMap((prefix) =>
    [
      "/",
      "/a-propos",
      "/activites",
      "/solutions",
      "/realisations",
      "/actualites",
      "/contact",
      "/mentions-legales",
      "/confidentialite",
      "/404",
    ].map((path) => (path === "/" ? prefix || "/" : prefix + path)),
  ),
} satisfies Config;
