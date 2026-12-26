import { handleAdminAuth, readAdminSession, type AdminAuthEnv } from "./admin-auth";
type Locale = "fr" | "en" | "ar";
type ContentStatus = "draft" | "published" | "archived";

interface D1Result<T> {
  results: T[];
  success: boolean;
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
}

interface ContentDatabase {
  prepare(sql: string): D1Statement;
}

interface MediaBucket {
  get(
    key: string,
  ): Promise<{ body: ReadableStream<Uint8Array>; httpMetadata?: { contentType?: string } } | null>;
  delete(key: string): Promise<void>;
  put(
    key: string,
    value: ArrayBuffer,
    options: { httpMetadata: { contentType: string }; customMetadata: Record<string, string> },
  ): Promise<unknown>;
}

export interface AdminEnv extends AdminAuthEnv {
  CONTENT_DB: ContentDatabase;
  MEDIA_BUCKET: MediaBucket;
}

const ADMIN_ORIGIN = "https://admin.universpk.com";
const MAX_JSON_BYTES = 1_000_000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

type TranslationInput = {
  locale: Locale;
  title?: string;
  eyebrow?: string;
  summary?: string;
  description?: string;
  content?: unknown;
  seoTitle?: string;
  seoDescription?: string;
};

function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown, max = 20_000): string | null {
  if (typeof value !== "string") return null;
  const clean = value.trim();
  return clean.length <= max ? clean : null;
}

function isLocale(value: unknown): value is Locale {
  return value === "fr" || value === "en" || value === "ar";
}

function isStatus(value: unknown): value is ContentStatus {
  return value === "draft" || value === "published" || value === "archived";
}

function validSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function parseTranslations(value: unknown): TranslationInput[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 3) return null;
  const result: TranslationInput[] = [];
  const seen = new Set<Locale>();
  for (const item of value) {
    if (!isRecord(item) || !isLocale(item.locale) || seen.has(item.locale)) return null;
    seen.add(item.locale);
    const fields = [
      "title",
      "eyebrow",
      "summary",
      "description",
      "seoTitle",
      "seoDescription",
    ] as const;
    const translated: TranslationInput = { locale: item.locale };
    for (const field of fields) {
      if (item[field] !== undefined) {
        const parsed = text(item[field]);
        if (parsed === null) return null;
        translated[field] = parsed;
      }
    }
    if (item.content !== undefined) {
      try {
        const serialized = JSON.stringify(item.content);
        if (serialized === undefined || serialized.length > MAX_JSON_BYTES) return null;
        translated.content = JSON.parse(serialized) as unknown;
      } catch {
        return null;
      }
    }
    result.push(translated);
  }
  return result;
}

async function audit(
  db: ContentDatabase,
  actor: string,
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, unknown> = {},
) {
  await db
    .prepare(
      "INSERT INTO admin_audit_log (id, actor_email, action, entity_type, entity_id, details_json) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .bind(crypto.randomUUID(), actor, action, entityType, entityId, JSON.stringify(details))
    .run();
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_JSON_BYTES) return null;
  try {
    const value: unknown = await request.json();
    return isRecord(value) ? value : null;
  } catch {
    return null;
  }
}

async function savePage(request: Request, env: AdminEnv, actor: string, id?: string) {
  const body = await readJson(request);
  if (!body) return json({ error: "Corps JSON invalide ou trop volumineux." }, 400);
  const slug = text(body.slug, 100);
  const status = body.status === undefined ? "draft" : body.status;
  const sortOrder = Number.isInteger(body.sortOrder) ? Number(body.sortOrder) : 0;
  const translations = parseTranslations(body.translations);
  if (!validSlug(slug) || !isStatus(status) || !translations) {
    return json({ error: "Vérifie le slug, le statut et les traductions." }, 400);
  }
  const pageId = id ?? crypto.randomUUID();
  const existing = await env.CONTENT_DB.prepare("SELECT id FROM site_pages WHERE id = ?")
    .bind(pageId)
    .first<{ id: string }>();
  if (id && !existing) return json({ error: "Page introuvable." }, 404);
  const publishedAt = status === "published" ? new Date().toISOString() : null;
  await env.CONTENT_DB.prepare(
    "INSERT INTO site_pages (id, slug, status, sort_order, published_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, status=excluded.status, sort_order=excluded.sort_order, published_at=CASE WHEN excluded.status='published' THEN COALESCE(site_pages.published_at, excluded.published_at) ELSE NULL END, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
  )
    .bind(pageId, slug, status, sortOrder, publishedAt)
    .run();

  for (const translation of translations) {
    const translationId = crypto.randomUUID();
    await env.CONTENT_DB.prepare(
      "INSERT INTO page_translations (id, page_id, locale, title, eyebrow, description, content_json, seo_title, seo_description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(page_id, locale) DO UPDATE SET title=excluded.title, eyebrow=excluded.eyebrow, description=excluded.description, content_json=excluded.content_json, seo_title=excluded.seo_title, seo_description=excluded.seo_description, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
    )
      .bind(
        translationId,
        pageId,
        translation.locale,
        translation.title ?? "",
        translation.eyebrow ?? "",
        translation.description ?? "",
        JSON.stringify(translation.content ?? {}),
        translation.seoTitle ?? "",
        translation.seoDescription ?? "",
      )
      .run();
  }
  await audit(env.CONTENT_DB, actor, id ? "update" : "create", "page", pageId, { slug, status });
  return json({ id: pageId, slug, status });
}

async function saveItem(request: Request, env: AdminEnv, actor: string, id?: string) {
  const body = await readJson(request);
  if (!body) return json({ error: "Corps JSON invalide ou trop volumineux." }, 400);
  const type = body.type;
  const slug = text(body.slug, 100);
  const status = body.status === undefined ? "draft" : body.status;
  const sortOrder = Number.isInteger(body.sortOrder) ? Number(body.sortOrder) : 0;
  const featured = body.featured === true ? 1 : 0;
  const translations = parseTranslations(body.translations);
  if (
    !["activity", "solution", "project", "news"].includes(String(type)) ||
    !validSlug(slug) ||
    !isStatus(status) ||
    !translations
  ) {
    return json({ error: "Vérifie le type, le slug, le statut et les traductions." }, 400);
  }
  const itemId = id ?? crypto.randomUUID();
  const existing = await env.CONTENT_DB.prepare("SELECT id FROM content_items WHERE id = ?")
    .bind(itemId)
    .first<{ id: string }>();
  if (id && !existing) return json({ error: "Contenu introuvable." }, 404);
  const publishedAt = status === "published" ? new Date().toISOString() : null;
  await env.CONTENT_DB.prepare(
    "INSERT INTO content_items (id, type, slug, status, sort_order, featured, published_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET type=excluded.type, slug=excluded.slug, status=excluded.status, sort_order=excluded.sort_order, featured=excluded.featured, published_at=CASE WHEN excluded.status='published' THEN COALESCE(content_items.published_at, excluded.published_at) ELSE NULL END, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
  )
    .bind(itemId, type, slug, status, sortOrder, featured, publishedAt)
    .run();

  for (const translation of translations) {
    await env.CONTENT_DB.prepare(
      "INSERT INTO content_translations (id, content_id, locale, title, summary, description, body_json, seo_title, seo_description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(content_id, locale) DO UPDATE SET title=excluded.title, summary=excluded.summary, description=excluded.description, body_json=excluded.body_json, seo_title=excluded.seo_title, seo_description=excluded.seo_description, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
    )
      .bind(
        crypto.randomUUID(),
        itemId,
        translation.locale,
        translation.title ?? "",
        translation.summary ?? "",
        translation.description ?? "",
        JSON.stringify(translation.content ?? {}),
        translation.seoTitle ?? "",
        translation.seoDescription ?? "",
      )
      .run();
  }
  await audit(env.CONTENT_DB, actor, id ? "update" : "create", "content_item", itemId, {
    type,
    slug,
    status,
  });
  return json({ id: itemId, type, slug, status });
}

export async function handleAdminApi(request: Request, env: AdminEnv): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "");
  const method = request.method.toUpperCase();
  const authResponse = await handleAdminAuth(request, env);
  if (authResponse) return authResponse;
  const session = await readAdminSession(request, env);
  if (!session) return json({ error: "Session administrateur requise." }, 401);
  const actor = session.email;
  if (method !== "GET" && request.headers.get("origin") !== ADMIN_ORIGIN) {
    return json({ error: "Origine non autorisée." }, 403);
  }

  try {
    if (method === "GET" && path === "/api/maintenance") {
      const setting = await env.CONTENT_DB.prepare(
        "SELECT value_json FROM site_settings WHERE setting_key = ?",
      )
        .bind("maintenance_mode")
        .first<{ value_json: string }>();
      let enabled = false;
      try {
        enabled = JSON.parse(setting?.value_json ?? "false") === true;
      } catch {
        enabled = false;
      }
      return json({ enabled });
    }

    if (method === "POST" && path === "/api/maintenance") {
      const body = await readJson(request);
      if (!body || typeof body.enabled !== "boolean") {
        return json({ error: "État de maintenance invalide." }, 400);
      }
      await env.CONTENT_DB.prepare(
        "INSERT INTO site_settings (setting_key, value_json) VALUES (?, ?) ON CONFLICT(setting_key) DO UPDATE SET value_json=excluded.value_json, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
      )
        .bind("maintenance_mode", JSON.stringify(body.enabled))
        .run();
      await audit(env.CONTENT_DB, actor, body.enabled ? "enable" : "disable", "maintenance", null);
      return json({ enabled: body.enabled });
    }

    if (method === "GET" && path === "/api/content") {
      const [pages, items, settings, media] = await Promise.all([
        env.CONTENT_DB.prepare(
          "SELECT p.id, p.slug, p.status, p.sort_order AS sortOrder, p.updated_at AS updatedAt, (SELECT COUNT(*) FROM page_translations t WHERE t.page_id=p.id) AS translationCount FROM site_pages p ORDER BY p.sort_order, p.slug",
        ).all(),
        env.CONTENT_DB.prepare(
          "SELECT c.id, c.type, c.slug, c.status, c.sort_order AS sortOrder, c.featured, c.updated_at AS updatedAt, (SELECT COUNT(*) FROM content_translations t WHERE t.content_id=c.id) AS translationCount FROM content_items c ORDER BY c.type, c.sort_order, c.slug",
        ).all(),
        env.CONTENT_DB.prepare(
          "SELECT setting_key AS key, value_json AS value FROM site_settings ORDER BY setting_key",
        ).all(),
        env.CONTENT_DB.prepare(
          "SELECT id, filename, content_type AS contentType, size_bytes AS sizeBytes, alt_text AS altText, created_at AS createdAt FROM media_assets ORDER BY created_at DESC LIMIT 100",
        ).all(),
      ]);
      return json({
        pages: pages.results,
        items: items.results,
        settings: settings.results,
        media: media.results,
      });
    }

    if (method === "GET" && /^\/api\/(pages|items)\/[a-f0-9-]+$/.test(path)) {
      const parts = path.split("/");
      const kind = parts[3];
      const id = parts[4];
      if (kind === "pages") {
        const page = await env.CONTENT_DB.prepare("SELECT * FROM site_pages WHERE id = ?")
          .bind(id)
          .first();
        if (!page) return json({ error: "Page introuvable." }, 404);
        const translations = await env.CONTENT_DB.prepare(
          "SELECT locale, title, eyebrow, description, content_json AS content, seo_title AS seoTitle, seo_description AS seoDescription FROM page_translations WHERE page_id = ? ORDER BY locale",
        )
          .bind(id)
          .all();
        return json({ page, translations: translations.results });
      }
      const item = await env.CONTENT_DB.prepare("SELECT * FROM content_items WHERE id = ?")
        .bind(id)
        .first();
      if (!item) return json({ error: "Contenu introuvable." }, 404);
      const translations = await env.CONTENT_DB.prepare(
        "SELECT locale, title, summary, description, body_json AS content, seo_title AS seoTitle, seo_description AS seoDescription FROM content_translations WHERE content_id = ? ORDER BY locale",
      )
        .bind(id)
        .all();
      return json({ item, translations: translations.results });
    }

    if (method === "POST" && path === "/api/pages") return savePage(request, env, actor);
    if (method === "POST" && path === "/api/items") return saveItem(request, env, actor);
    const pageMatch = path.match(/^\/api\/pages\/([a-f0-9-]+)$/);
    if (method === "PATCH" && pageMatch) return savePage(request, env, actor, pageMatch[1]);
    const itemMatch = path.match(/^\/api\/items\/([a-f0-9-]+)$/);
    if (method === "PATCH" && itemMatch) return saveItem(request, env, actor, itemMatch[1]);

    const mediaMatch = path.match(/^\/api\/media\/([a-f0-9-]{36})$/);
    if (method === "DELETE" && mediaMatch) {
      const media = await env.CONTENT_DB.prepare("SELECT object_key FROM media_assets WHERE id = ?")
        .bind(mediaMatch[1])
        .first<{ object_key: string }>();
      if (!media) return json({ error: "Image introuvable." }, 404);
      await env.MEDIA_BUCKET.delete(media.object_key);
      await env.CONTENT_DB.prepare("DELETE FROM media_assets WHERE id = ?")
        .bind(mediaMatch[1])
        .run();
      await audit(env.CONTENT_DB, actor, "delete", "media", mediaMatch[1]!);
      return json({ deleted: true });
    }

    if (method === "POST" && path === "/api/media") {
      const form = await request.formData();
      const file = form.get("file");
      const altText = text(form.get("altText"), 500);
      if (!(file instanceof File) || !altText || !IMAGE_TYPES.has(file.type)) {
        return json(
          { error: "Choisis une image JPG, PNG, WebP ou AVIF et renseigne son texte alternatif." },
          400,
        );
      }
      if (file.size < 1 || file.size > MAX_IMAGE_BYTES) {
        return json({ error: "L’image doit peser moins de 8 Mo." }, 400);
      }
      const id = crypto.randomUUID();
      const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
      const objectKey = `media/${id}.${extension}`;
      await env.MEDIA_BUCKET.put(objectKey, await file.arrayBuffer(), {
        httpMetadata: { contentType: file.type },
        customMetadata: { altText },
      });
      await env.CONTENT_DB.prepare(
        "INSERT INTO media_assets (id, object_key, filename, content_type, size_bytes, alt_text) VALUES (?, ?, ?, ?, ?, ?)",
      )
        .bind(id, objectKey, file.name.slice(0, 255), file.type, file.size, altText)
        .run();
      await audit(env.CONTENT_DB, actor, "upload", "media", id, {
        contentType: file.type,
        sizeBytes: file.size,
      });
      return json({ id, objectKey, url: `/media/${id}`, filename: file.name, altText }, 201);
    }

    if (method === "POST" && path === "/api/settings") {
      const body = await readJson(request);
      if (
        !body ||
        typeof body.key !== "string" ||
        !/^[a-z0-9_-]{1,80}$/.test(body.key) ||
        body.value === undefined
      ) {
        return json({ error: "Paramètre invalide." }, 400);
      }
      const serialized = JSON.stringify(body.value);
      if (serialized.length > 20_000) return json({ error: "Paramètre trop volumineux." }, 400);
      await env.CONTENT_DB.prepare(
        "INSERT INTO site_settings (setting_key, value_json) VALUES (?, ?) ON CONFLICT(setting_key) DO UPDATE SET value_json=excluded.value_json, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
      )
        .bind(body.key, serialized)
        .run();
      await audit(env.CONTENT_DB, actor, "update", "setting", body.key);
      return json({ key: body.key });
    }

    return json({ error: "Route introuvable." }, 404);
  } catch {
    return json({ error: "Une erreur est survenue. Réessaie dans un instant." }, 500);
  }
}

export async function handlePublicMedia(request: Request, env: AdminEnv): Promise<Response> {
  if (request.method !== "GET") return new Response("Method Not Allowed", { status: 405 });
  const id = new URL(request.url).pathname.split("/").filter(Boolean)[1];
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) return new Response("Not Found", { status: 404 });
  try {
    const asset = await env.CONTENT_DB.prepare(
      "SELECT object_key, content_type FROM media_assets WHERE id = ?",
    )
      .bind(id)
      .first<{ object_key: string; content_type: string }>();
    if (!asset) return new Response("Not Found", { status: 404 });
    const object = await env.MEDIA_BUCKET.get(asset.object_key);
    if (!object) return new Response("Not Found", { status: 404 });
    return new Response(object.body, {
      headers: {
        "Content-Type": object.httpMetadata?.contentType ?? asset.content_type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Service Unavailable", { status: 503 });
  }
}

export async function handlePublicContent(request: Request, env: AdminEnv): Promise<Response> {
  if (request.method !== "GET") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: "GET" },
    });
  }

  const url = new URL(request.url);
  const requestedLocale = url.searchParams.get("locale");
  const locale: Locale = isLocale(requestedLocale) ? requestedLocale : "fr";

  try {
    const [pages, items] = await Promise.all([
      env.CONTENT_DB.prepare(
        "SELECT p.slug, COALESCE(t.title, tf.title, '') AS title, COALESCE(t.eyebrow, tf.eyebrow, '') AS eyebrow, COALESCE(t.description, tf.description, '') AS description, COALESCE(t.content_json, tf.content_json, '{}') AS content, COALESCE(t.seo_title, tf.seo_title, '') AS seoTitle, COALESCE(t.seo_description, tf.seo_description, '') AS seoDescription FROM site_pages p LEFT JOIN page_translations t ON t.page_id = p.id AND t.locale = ? LEFT JOIN page_translations tf ON tf.page_id = p.id AND tf.locale = 'fr' WHERE p.status = 'published' AND (? = 'fr' OR t.id IS NOT NULL) ORDER BY p.sort_order, p.slug",
      )
        .bind(locale, locale)
        .all(),
      env.CONTENT_DB.prepare(
        "SELECT c.id, c.type, c.slug, c.sort_order AS sortOrder, c.featured, COALESCE(t.title, tf.title, '') AS title, COALESCE(t.summary, tf.summary, '') AS summary, COALESCE(t.description, tf.description, '') AS description, COALESCE(t.body_json, tf.body_json, '{}') AS content, COALESCE(t.seo_title, tf.seo_title, '') AS seoTitle, COALESCE(t.seo_description, tf.seo_description, '') AS seoDescription FROM content_items c LEFT JOIN content_translations t ON t.content_id = c.id AND t.locale = ? LEFT JOIN content_translations tf ON tf.content_id = c.id AND tf.locale = 'fr' WHERE c.status = 'published' AND (? = 'fr' OR c.type = 'news' OR t.id IS NOT NULL) ORDER BY c.type, c.sort_order, c.slug",
      )
        .bind(locale, locale)
        .all(),
    ]);

    const parseContent = (value: unknown) => {
      if (typeof value !== "string") return {};
      try {
        return JSON.parse(value) as unknown;
      } catch {
        return {};
      }
    };

    return Response.json(
      {
        locale,
        pages: pages.results.map((page) => ({
          ...page,
          content: parseContent(page.content),
        })),
        items: items.results.map((item) => ({
          ...item,
          featured: item.featured === 1,
          content: parseContent(item.content),
        })),
      },
      {
        headers: {
          "Cache-Control": "public, max-age=60, s-maxage=60",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  } catch {
    return Response.json(
      { error: "Contenu temporairement indisponible." },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
