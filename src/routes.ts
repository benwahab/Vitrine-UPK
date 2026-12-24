import { index, route } from "@react-router/dev/routes";
import type { RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("a-propos", "routes/a-propos.tsx"),
  route("activites", "routes/activites.tsx"),
  route("solutions", "routes/solutions.tsx"),
  route("realisations", "routes/realisations.tsx"),
  route("actualites", "routes/actualites.tsx"),
  route("contact", "routes/contact.tsx"),
  route("admin", "routes/admin.tsx"),
  route("mentions-legales", "routes/mentions-legales.tsx"),
  route("confidentialite", "routes/confidentialite.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
