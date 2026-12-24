import { handleContact, type ContactEnv } from "../functions/api/contact";

type StaticAssets = {
  fetch(request: Request): Promise<Response>;
};

type VitrineEnv = ContactEnv & {
  ASSETS: StaticAssets;
};

/**
 * Worker autonome de Vitrine-UPK.
 * Les pages sont servies comme assets statiques ; seule l'API de contact
 * est exécutée par le Worker. Aucun lien avec le Worker de l'application UPK.
 */
const worker = {
  async fetch(request: Request, env: VitrineEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact") {
      return handleContact(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
