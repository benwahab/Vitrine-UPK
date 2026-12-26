/*
 * React Router écrit l'hydratation dans des scripts inline propres à chaque page. La limite
 * de 2 000 caractères par ligne de `_headers` ne permet pas de lister toutes leurs
 * empreintes : le Worker les ajoute page par page.
 */
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;
const HEADER = "Content-Security-Policy";

async function hash(body: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body));
  return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`;
}

export async function withPageCsp(response: Response): Promise<Response> {
  const policy = response.headers.get(HEADER);
  if (!policy) return response;

  // Un 304 remplacerait la politique mémorisée par le navigateur, sans ses empreintes.
  if (response.status === 304) {
    const headers = new Headers(response.headers);
    headers.delete(HEADER);
    return new Response(null, { status: 304, headers });
  }
  if (!response.headers.get("content-type")?.includes("text/html")) return response;

  const html = await response.text();
  const bodies = [...html.matchAll(INLINE_SCRIPT)].map((match) => match[1] ?? "");
  const hashes = await Promise.all(bodies.filter((body) => body.trim()).map(hash));
  const headers = new Headers(response.headers);
  headers.set(HEADER, policy.replace("script-src 'self'", `script-src 'self' ${hashes.join(" ")}`));
  return new Response(html, { status: response.status, headers });
}
