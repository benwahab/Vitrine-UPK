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

/**
 * Worker autonome de Vitrine-UPK.
 * Les pages restent des assets statiques ; les API du formulaire et de
 * l'administration ainsi que les médias passent par ce Worker.
 */
const worker = {
  async fetch(request: Request, env: VitrineEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/public/content") {
      return handlePublicContent(request, env);
    }

    if (url.pathname === "/api/contact") {
      return handleContact(request, env);
    }

    if (url.pathname.startsWith("/admin/api/")) {
      return handleAdminApi(request, env);
    }

    if (url.pathname.startsWith("/media/")) {
      return handlePublicMedia(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
