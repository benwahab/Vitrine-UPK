import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

type Locale = "fr" | "en" | "ar";
type Kind = "page" | "item";
type Status = "draft" | "published" | "archived";
type ItemType = "activity" | "solution" | "project" | "news";

type PageSummary = {
  id: string;
  slug: string;
  status: Status;
  sortOrder: number;
  translationCount: number;
};
type ItemSummary = PageSummary & {
  type: ItemType;
  featured: number;
};
type AdminData = {
  pages: PageSummary[];
  items: ItemSummary[];
  media: Array<{
    id: string;
    filename: string;
    contentType: string;
    sizeBytes: number;
    altText: string;
    createdAt: string;
  }>;
  settings: Array<{ key: string; value: string }>;
};
type Translation = {
  locale: Locale;
  title: string;
  eyebrow: string;
  summary: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  content: string;
};
type Draft = {
  id?: string;
  kind: Kind;
  type: ItemType;
  slug: string;
  status: Status;
  sortOrder: number;
  featured: boolean;
  translations: Record<Locale, Translation>;
};

const locales: Locale[] = ["fr", "en", "ar"];
const localeNames: Record<Locale, string> = { fr: "Français", en: "English", ar: "العربية" };
const typeNames: Record<ItemType, string> = {
  activity: "Activités",
  solution: "Solutions",
  project: "Réalisations",
  news: "Actualités",
};

function emptyTranslation(locale: Locale): Translation {
  return {
    locale,
    title: "",
    eyebrow: "",
    summary: "",
    description: "",
    seoTitle: "",
    seoDescription: "",
    content: "{}",
  };
}

function emptyDraft(kind: Kind, type: ItemType = "activity"): Draft {
  return {
    kind,
    type,
    slug: "",
    status: "draft",
    sortOrder: 0,
    featured: false,
    translations: {
      fr: emptyTranslation("fr"),
      en: emptyTranslation("en"),
      ar: emptyTranslation("ar"),
    },
  };
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) throw new Error(data.error ?? "La requête a échoué.");
  return data;
}

function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [data, setData] = useState<AdminData>({
    pages: [],
    items: [],
    media: [],
    settings: [],
  });
  const [activeTab, setActiveTab] = useState<"overview" | "pages" | ItemType | "media" | "settings">("overview");
  const [settingKey, setSettingKey] = useState("");
  const [settingValue, setSettingValue] = useState("{}");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [activeLocale, setActiveLocale] = useState<Locale>("fr");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageAlt, setImageAlt] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deletingMediaId, setDeletingMediaId] = useState<string | null>(null);

  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceBusy, setMaintenanceBusy] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileMenuOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [activeTab]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("upk-theme", next);
    } catch {
      // Le choix du thème reste utilisable même si le stockage est indisponible.
    }
    setTheme(next);
  }

  useEffect(() => {
    void api<{ enabled: boolean }>("/api/maintenance")
      .then((result) => setMaintenanceEnabled(result.enabled))
      .catch(() => setError("Impossible de vérifier le mode maintenance."));
  }, []);

  async function toggleMaintenance() {
    setMaintenanceBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await api<{ enabled: boolean }>("/api/maintenance", {
        method: "POST",
        body: JSON.stringify({ enabled: !maintenanceEnabled }),
      });
      setMaintenanceEnabled(result.enabled);
      setNotice(
        result.enabled
          ? "Mode maintenance activé. Le site public affiche désormais la page de maintenance."
          : "Mode maintenance désactivé. Le site public est de nouveau accessible.",
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Impossible de modifier le mode maintenance.",
      );
    } finally {
      setMaintenanceBusy(false);
    }
  }

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<AdminData>("/api/content");
      setData(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible de charger les contenus.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const entries = useMemo(() => {
    if (activeTab === "overview" || activeTab === "media" || activeTab === "settings") return [];
    const source =
      activeTab === "pages" ? data.pages : data.items.filter((item) => item.type === activeTab);
    return statusFilter === "all"
      ? source
      : source.filter((entry) => entry.status === statusFilter);
  }, [activeTab, data, statusFilter]);

  const openEntry = useCallback(async (kind: Kind, id: string) => {
    setError("");
    setNotice("");
    try {
      const result = await api<{
        page?: { id: string; slug: string; status: Status; sort_order: number };
        item?: {
          id: string;
          slug: string;
          status: Status;
          sort_order: number;
          type: ItemType;
          featured: number;
        };
        translations: Array<{
          locale: Locale;
          title: string;
          eyebrow?: string;
          summary?: string;
          description: string;
          content: string;
          seoTitle: string;
          seoDescription: string;
        }>;
      }>(`/api/${kind === "page" ? "pages" : "items"}/${id}`);
      const entity = result.page ?? result.item;
      if (!entity) throw new Error("Contenu introuvable.");
      const next = emptyDraft(kind, result.item?.type ?? "activity");
      next.id = id;
      next.slug = entity.slug;
      next.status = entity.status;
      next.sortOrder = entity.sort_order;
      next.featured = result.item?.featured === 1;
      for (const translation of result.translations) {
        next.translations[translation.locale] = {
          locale: translation.locale,
          title: translation.title ?? "",
          eyebrow: translation.eyebrow ?? "",
          summary: translation.summary ?? "",
          description: translation.description ?? "",
          seoTitle: translation.seoTitle ?? "",
          seoDescription: translation.seoDescription ?? "",
          content:
            typeof translation.content === "string"
              ? JSON.stringify(JSON.parse(translation.content), null, 2)
              : "{}",
        };
      }
      setDraft(next);
      setSelectedId(id);
      setActiveLocale("fr");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible d'ouvrir ce contenu.");
    }
  }, []);

  function updateDraft<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }

  function updateTranslation<K extends keyof Translation>(key: K, value: Translation[K]) {
    setDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        translations: {
          ...current.translations,
          [activeLocale]: { ...current.translations[activeLocale], [key]: value },
        },
      };
    });
  }

  function contentFields(): Array<{ key: string; value: string }> {
    if (!draft) return [];
    try {
      const parsed: unknown = JSON.parse(draft.translations[activeLocale].content || "{}");
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
      return Object.entries(parsed as Record<string, unknown>).map(([key, value]) => ({
        key,
        value: typeof value === "string" ? value : JSON.stringify(value, null, 2),
      }));
    } catch {
      return [];
    }
  }

  function updateContentFields(fields: Array<{ key: string; value: string }>) {
    const next: Record<string, unknown> = {};
    for (const field of fields) {
      const key = field.key.trim();
      if (!key) continue;
      try {
        next[key] = JSON.parse(field.value);
      } catch {
        next[key] = field.value;
      }
    }
    updateTranslation("content", JSON.stringify(next, null, 2));
  }

  function updateContentField(index: number, patch: Partial<{ key: string; value: string }>) {
    const fields = contentFields();
    const current = fields[index] ?? { key: "", value: "" };
    fields[index] = {
      key: patch.key ?? current.key,
      value: patch.value ?? current.value,
    };
    updateContentFields(fields);
  }

  function addContentField() {
    updateContentFields([...contentFields(), { key: "nouveauChamp", value: "" }]);
  }

  function removeContentField(index: number) {
    updateContentFields(contentFields().filter((_, fieldIndex) => fieldIndex !== index));
  }

  async function saveContent(status?: Status) {
    if (!draft) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const translations = locales
        .map((locale) => draft.translations[locale])
        .filter((translation) => translation.title.trim() || translation.description.trim())
        .map((translation) => ({
          locale: translation.locale,
          title: translation.title,
          eyebrow: translation.eyebrow,
          summary: translation.summary,
          description: translation.description,
          seoTitle: translation.seoTitle,
          seoDescription: translation.seoDescription,
          content: JSON.parse(translation.content || "{}") as unknown,
        }));
      if (translations.length === 0) {
        throw new Error("Renseigne au moins le titre ou la description en français.");
      }
      const payload = {
        slug: draft.slug,
        status: status ?? draft.status,
        sortOrder: draft.sortOrder,
        featured: draft.featured,
        ...(draft.kind === "item" ? { type: draft.type } : {}),
        translations,
      };
      await api(
        `/api/${draft.kind === "page" ? "pages" : "items"}${draft.id ? `/${draft.id}` : ""}`,
        {
          method: draft.id ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );
      setNotice(
        status === "published" || (!status && draft.status === "published")
          ? "Contenu marqué comme publié."
          : "Modifications enregistrées.",
      );
      setDraft(null);
      setSelectedId(null);
      await refresh();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Impossible d'enregistrer les modifications.",
      );
    } finally {
      setSaving(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveContent();
  }

  async function uploadImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!imageFile || !imageAlt.trim()) {
      setError("Choisis une image et renseigne son texte alternatif.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const form = new FormData();
      form.set("file", imageFile);
      form.set("altText", imageAlt);
      await api("/api/media", { method: "POST", body: form });
      setImageFile(null);
      setImageAlt("");
      setNotice("Image ajoutée à la médiathèque.");
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Échec de l'envoi de l'image.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteMedia(id: string) {
    if (!window.confirm("Supprimer définitivement cette image de la médiathèque ?")) return;
    setDeletingMediaId(id);
    setError("");
    setNotice("");
    try {
      await api(`/api/media/${id}`, { method: "DELETE" });
      setNotice("Image supprimée de la médiathèque.");
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible de supprimer cette image.");
    } finally {
      setDeletingMediaId(null);
    }
  }

  async function saveSetting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const key = settingKey.trim();
    if (!/^[a-z0-9_-]{1,80}$/.test(key)) {
      setError(
        "La clé doit contenir uniquement des lettres minuscules, chiffres, tirets ou tirets bas.",
      );
      return;
    }
    let value: unknown;
    try {
      value = JSON.parse(settingValue);
    } catch {
      setError("La valeur doit être un JSON valide.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await api("/api/settings", {
        method: "POST",
        body: JSON.stringify({ key, value }),
      });
      setNotice("Paramètre enregistré.");
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible d'enregistrer ce paramètre.");
    } finally {
      setSaving(false);
    }
  }

  function editSetting(setting: { key: string; value: string }) {
    setSettingKey(setting.key);
    try {
      setSettingValue(JSON.stringify(JSON.parse(setting.value), null, 2));
    } catch {
      setSettingValue(JSON.stringify(setting.value, null, 2));
    }
  }

  function displaySettingValue(value: string) {
    try {
      return JSON.stringify(JSON.parse(value));
    } catch {
      return value;
    }
  }

  function startNew() {
    const kind: Kind = activeTab === "pages" ? "page" : "item";
    const type: ItemType =
      activeTab === "pages" || activeTab === "overview" || activeTab === "media" || activeTab === "settings"
        ? "activity"
        : activeTab;
    setDraft(emptyDraft(kind, type));
    setSelectedId(null);
    setActiveLocale("fr");
    setError("");
    setNotice("");
  }

  const navigationGroups = [
    { title: "Pilotage", items: [{ key: "overview" as const, label: "Vue d’ensemble", icon: "◫" }] },
    { title: "Gestion du site", items: [
      { key: "pages" as const, label: "Pages du site", icon: "▤" },
      { key: "activity" as const, label: "Activités", icon: "◈" },
      { key: "solution" as const, label: "Solutions", icon: "◇" },
      { key: "project" as const, label: "Réalisations", icon: "▣" },
      { key: "news" as const, label: "Actualités", icon: "◷" },
    ] },
    { title: "Ressources", items: [{ key: "media" as const, label: "Médiathèque", icon: "▧" }] },
    { title: "Configuration", items: [{ key: "settings" as const, label: "SEO & paramètres", icon: "⚙" }] },
  ];

  const tabButton = (
    key: typeof activeTab,
    label: string,
    icon: string,
    compact = sidebarCollapsed,
    onNavigate?: () => void,
  ) => (
    <button
      type="button"
      onClick={() => {
        setActiveTab(key);
        setDraft(null);
        setSelectedId(null);
        setError("");
        setNotice("");
        onNavigate?.();
      }}
      aria-current={activeTab === key ? "page" : undefined}
      title={compact ? label : undefined}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${compact ? "justify-center px-0" : ""} ${activeTab === key ? "bg-brand text-white shadow-sm" : "text-muted-ink hover:bg-muted hover:text-ink"}`}
    >
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-current/10 text-base">{icon}</span>
      {!compact ? <span className="min-w-0 flex-1 truncate">{label}</span> : null}
    </button>
  );

  const navigation = (compact = sidebarCollapsed, onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1" aria-label="Navigation de l’administration">
      {navigationGroups.map((group) => (
        <div key={group.title} className="mt-4 first:mt-0">
          {!compact ? <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-ink">{group.title}</p> : null}
          <div className="flex flex-col gap-1">
            {group.items.map((item) => tabButton(item.key, item.label, item.icon, compact, onNavigate))}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface text-ink">
      <div className="mx-auto flex min-h-screen w-full max-w-[1680px]">
        <aside className={`sticky top-0 hidden h-screen shrink-0 flex-col border-e border-line bg-card px-3 py-4 transition-[width] duration-200 lg:flex ${sidebarCollapsed ? "w-[5.25rem]" : "w-64"}`}>
          <div className={`flex items-center ${sidebarCollapsed ? "justify-center" : "justify-between"}`}>
            {sidebarCollapsed ? (
              <span className="grid size-10 place-items-center rounded-xl bg-brand text-lg font-black text-white" aria-label="Univers PK">U</span>
            ) : (
              <img src="/logo/upk-logo.png" alt="Univers PK" width={216} height={92} className="h-10 max-w-[9rem] object-contain" />
            )}
            {!sidebarCollapsed ? (
              <button type="button" onClick={() => setSidebarCollapsed(true)} className="grid size-9 place-items-center rounded-lg text-muted-ink hover:bg-muted" aria-label="Réduire le menu">‹</button>
            ) : null}
          </div>
          {sidebarCollapsed ? (
            <button type="button" onClick={() => setSidebarCollapsed(false)} className="mx-auto mt-3 grid size-9 place-items-center rounded-lg text-muted-ink hover:bg-muted" aria-label="Déployer le menu">›</button>
          ) : (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
              <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              <span className="truncate text-xs font-semibold text-ink">Administration sécurisée</span>
            </div>
          )}
          <div className="mt-5 min-h-0 flex-1 overflow-y-auto pb-4">{navigation()}</div>
          {!sidebarCollapsed ? (
            <div className="mt-auto rounded-xl border border-line bg-muted/70 p-3">
              <p className="text-xs font-semibold text-ink">Publication multilingue</p>
              <p className="mt-1 text-[11px] leading-4 text-muted-ink">Français · English · العربية</p>
            </div>
          ) : null}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-card/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" onClick={() => setMobileMenuOpen(true)} className="grid size-10 place-items-center rounded-xl border border-line text-ink lg:hidden" aria-label="Ouvrir le menu" aria-expanded={mobileMenuOpen}>☰</button>
              <div className="min-w-0">
                <p className="hidden text-xs font-semibold text-muted-ink sm:block">Univers PK / Administration</p>
                <h1 className="truncate text-sm font-bold text-ink sm:text-base">Gestion de la vitrine</h1>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button type="button" onClick={toggleTheme} className="grid size-10 place-items-center rounded-xl border border-line text-sm font-semibold text-ink hover:bg-muted" aria-label={theme === "dark" ? "Passer au thème clair" : "Passer au thème sombre"} title={theme === "dark" ? "Thème clair" : "Thème sombre"}>{theme === "dark" ? "☀" : "☾"}</button>
              <button type="button" onClick={() => void refresh()} className="hidden rounded-xl border border-line px-3 py-2 text-sm font-semibold text-ink hover:bg-muted sm:inline-flex">Actualiser</button>
              <button type="button" onClick={() => void toggleMaintenance()} disabled={maintenanceBusy} aria-pressed={maintenanceEnabled} className={`hidden rounded-xl border px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-50 md:inline-flex ${maintenanceEnabled ? "border-danger/40 bg-danger/10 text-danger" : "border-line text-ink hover:bg-muted"}`}>
                {maintenanceBusy ? "Mise à jour…" : maintenanceEnabled ? "Désactiver la maintenance" : "Mode maintenance"}
              </button>
              <button type="button" onClick={onLogout} className="rounded-xl px-2 py-2 text-sm font-semibold text-muted-ink hover:bg-muted hover:text-ink sm:px-3">Déconnexion</button>
            </div>
          </header>
          <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <section className="min-w-0">
          {error ? (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
            >
              {error}
            </div>
          ) : null}
          {notice ? (
            <div
              role="status"
              className="mb-4 rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink"
            >
              {notice}
            </div>
          ) : null}

          {activeTab === "overview" ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">Espace d’administration</p>
                  <h2 className="mt-1 text-2xl font-bold text-ink">Vue d’ensemble</h2>
                  <p className="mt-1 text-sm text-muted-ink">Pilote les contenus et la présence publique d’Univers PK.</p>
                </div>
                <button type="button" onClick={() => void refresh()} className="rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-semibold text-ink hover:bg-muted">Actualiser les données</button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Pages du site", value: data.pages.length, note: "Pages administrables" },
                  { label: "Contenus", value: data.items.length, note: "Activités, solutions, projets et actualités" },
                  { label: "Publiés", value: [...data.pages, ...data.items].filter((entry) => entry.status === "published").length, note: "Visibles sur la vitrine" },
                  { label: "Brouillons", value: [...data.pages, ...data.items].filter((entry) => entry.status === "draft").length, note: "À relire avant publication" },
                ].map((metric) => (
                  <article key={metric.label} className="rounded-2xl border border-line bg-card p-4 shadow-sm">
                    <p className="text-sm font-medium text-muted-ink">{metric.label}</p>
                    <p className="mt-3 text-3xl font-bold tabular-nums text-ink">{loading ? "—" : metric.value}</p>
                    <p className="mt-1 text-xs text-muted-ink">{metric.note}</p>
                  </article>
                ))}
              </div>
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
                <section className="rounded-2xl border border-line bg-card p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-ink">Accès rapides</h3>
                      <p className="mt-1 text-sm text-muted-ink">Les espaces de travail les plus utilisés.</p>
                    </div>
                    <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-text">CMS</span>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {([
                      ["pages", "Pages du site", "Gérer les pages et leurs traductions."],
                      ["activity", "Activités", "Présenter les domaines d’intervention."],
                      ["solution", "Solutions", "Mettre en avant les offres et services."],
                      ["project", "Réalisations", "Présenter les projets et références."],
                      ["news", "Actualités", "Publier les nouvelles de l’entreprise."],
                      ["media", "Médiathèque", "Centraliser les visuels du site."],
                    ] as const).map(([key, label, description]) => (
                      <button key={key} type="button" onClick={() => { setActiveTab(key); setDraft(null); setSelectedId(null); setError(""); setNotice(""); }} className="group rounded-xl border border-line p-4 text-start transition-colors hover:border-brand/40 hover:bg-muted/70">
                        <span className="block text-sm font-semibold text-ink">{label}</span>
                        <span className="mt-1 block text-xs leading-relaxed text-muted-ink">{description}</span>
                        <span className="mt-3 block text-xs font-semibold text-brand-text">Ouvrir l’espace →</span>
                      </button>
                    ))}
                  </div>
                </section>
                <section className="space-y-4">
                  <div className="rounded-2xl border border-line bg-card p-5">
                    <h3 className="font-semibold text-ink">État de publication</h3>
                    <p className="mt-1 text-sm text-muted-ink">Répartition des contenus enregistrés.</p>
                    {(["published", "draft", "archived"] as const).map((status) => {
                      const count = [...data.pages, ...data.items].filter((entry) => entry.status === status).length;
                      const label = status === "published" ? "Publiés" : status === "draft" ? "Brouillons" : "Archivés";
                      return <div key={status} className="mt-4">
                        <div className="flex justify-between gap-3 text-sm"><span className="text-muted-ink">{label}</span><strong className="text-ink">{loading ? "—" : count}</strong></div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className={status === "published" ? "h-full rounded-full bg-brand" : status === "draft" ? "h-full rounded-full bg-amber-500" : "h-full rounded-full bg-muted-ink/50"} style={{ width: `${Math.round(count / Math.max(1, data.pages.length + data.items.length) * 100)}%` }} /></div>
                      </div>;
                    })}
                  </div>
                  <div className="rounded-2xl border border-line bg-card p-5">
                    <h3 className="font-semibold text-ink">Médiathèque</h3>
                    <p className="mt-2 text-3xl font-bold tabular-nums text-ink">{loading ? "—" : data.media.length}</p>
                    <p className="text-xs text-muted-ink">Fichier(s) image enregistré(s)</p>
                    <button type="button" onClick={() => setActiveTab("media")} className="mt-4 text-sm font-semibold text-brand-text hover:underline">Gérer les médias →</button>
                  </div>
                </section>
              </div>
              <section className="rounded-2xl border border-line bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><h3 className="font-semibold text-ink">À compléter ou à relire</h3><p className="mt-1 text-sm text-muted-ink">Contenus qui ne sont pas encore publiés.</p></div>
                  <button type="button" onClick={() => { setActiveTab("pages"); setStatusFilter("draft"); }} className="text-sm font-semibold text-brand-text hover:underline">Voir les brouillons →</button>
                </div>
                <div className="mt-4 space-y-2">
                  {[...data.pages.map((entry) => ({ ...entry, kind: "page" as const })), ...data.items.map((entry) => ({ ...entry, kind: "item" as const }))].filter((entry) => entry.status === "draft" || entry.translationCount < 3).slice(0, 6).map((entry) => (
                    <button key={entry.id} type="button" onClick={() => void openEntry(entry.kind, entry.id)} className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3 text-start hover:bg-muted/70">
                      <span><strong className="block text-sm text-ink">{entry.slug}</strong><span className="text-xs text-muted-ink">{entry.translationCount}/3 langues renseignées</span></span>
                      <span className="text-xs font-semibold text-brand-text">{entry.status === "draft" ? "Brouillon" : "Traduction à compléter"} · Ouvrir</span>
                    </button>
                  ))}
                  {!loading && [...data.pages, ...data.items].filter((entry) => entry.status === "draft" || entry.translationCount < 3).length === 0 ? <p className="rounded-xl bg-muted p-4 text-sm text-muted-ink">Aucun contenu en attente. Tout est à jour !</p> : null}
                </div>
              </section>
              <section className="rounded-2xl border border-line bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><h3 className="font-semibold text-ink">Configuration générale</h3><p className="mt-1 text-sm text-muted-ink">Réglages SEO, paramètres et disponibilité de la vitrine.</p></div>
                  <button type="button" onClick={() => setActiveTab("settings")} className="rounded-xl border border-line px-3 py-2 text-sm font-semibold text-ink hover:bg-muted">SEO & paramètres</button>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/70 p-4">
                  <span className="text-sm text-ink">Mode maintenance</span>
                  <span className={maintenanceEnabled ? "rounded-full bg-danger/10 px-3 py-1 text-xs font-semibold text-danger" : "rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700"}>{maintenanceEnabled ? "Activé" : "Désactivé"}</span>
                </div>
              </section>
            </div>
          ) : activeTab === "settings" ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-ink">Paramètres du site</h2>
                <p className="mt-1 text-sm text-muted-ink">
                  Enregistre les paramètres structurés utilisés par les fonctions du site.
                </p>
              </div>
              <form
                onSubmit={(event) => void saveSetting(event)}
                className="rounded-2xl border border-line bg-card p-5"
              >
                <h3 className="font-semibold text-ink">Ajouter ou modifier un paramètre</h3>
                <div className="mt-4 grid gap-4">
                  <label className="block text-sm font-medium text-ink">
                    Clé
                    <input
                      value={settingKey}
                      onChange={(event) => setSettingKey(event.target.value.toLowerCase())}
                      maxLength={80}
                      pattern="[a-z0-9_-]{1,80}"
                      required
                      className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-mono font-normal"
                      placeholder="ex. contact_email"
                    />
                  </label>
                  <label className="block text-sm font-medium text-ink">
                    Valeur (JSON)
                    <textarea
                      value={settingValue}
                      onChange={(event) => setSettingValue(event.target.value)}
                      rows={6}
                      required
                      className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-mono text-sm font-normal"
                      spellCheck={false}
                    />
                  </label>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    disabled={saving || !settingKey.trim()}
                    className="rounded-xl bg-action px-4 py-2.5 text-sm font-semibold text-action-ink disabled:opacity-50"
                  >
                    {saving ? "Enregistrement…" : "Enregistrer le paramètre"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingKey("");
                      setSettingValue("{}");
                    }}
                    className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink"
                  >
                    Nouveau
                  </button>
                </div>
              </form>
              <div className="rounded-2xl border border-line bg-card p-5">
                <h3 className="font-semibold text-ink">
                  Paramètres enregistrés ({data.settings.length})
                </h3>
                <div className="mt-4 space-y-2">
                  {data.settings.map((setting) => (
                    <button
                      key={setting.key}
                      type="button"
                      onClick={() => editSetting(setting)}
                      className="w-full rounded-xl border border-line p-3 text-start hover:bg-muted"
                    >
                      <span className="block font-mono text-sm font-semibold text-ink">
                        {setting.key}
                      </span>
                      <span className="mt-1 block truncate font-mono text-xs text-muted-ink">
                        {displaySettingValue(setting.value)}
                      </span>
                      <span className="mt-2 block text-xs font-semibold text-brand-text">
                        Modifier ce paramètre
                      </span>
                    </button>
                  ))}
                  {data.settings.length === 0 ? (
                    <p className="rounded-xl bg-muted p-4 text-sm text-muted-ink">
                      Aucun paramètre enregistré pour le moment.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          ) : activeTab === "media" ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-ink">Médiathèque</h2>
                  <p className="mt-1 text-sm text-muted-ink">
                    Images hébergées dans le stockage privé de la vitrine.
                  </p>
                </div>
              </div>
              <form onSubmit={uploadImage} className="rounded-2xl border border-line bg-card p-5">
                <h3 className="font-semibold text-ink">Ajouter une image</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-medium text-ink">
                    Fichier (JPG, PNG, WebP ou AVIF, 8 Mo max)
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={(event) => setImageFile(event.currentTarget.files?.[0] ?? null)}
                      className="mt-2 block w-full text-sm text-muted-ink"
                    />
                  </label>
                  <label className="text-sm font-medium text-ink">
                    Texte alternatif
                    <input
                      value={imageAlt}
                      onChange={(event) => setImageAlt(event.currentTarget.value)}
                      maxLength={500}
                      required
                      className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal"
                      placeholder="Décris brièvement l’image"
                    />
                  </label>
                </div>
                <button
                  disabled={saving || !imageFile}
                  className="mt-4 rounded-xl bg-action px-4 py-2.5 text-sm font-semibold text-action-ink disabled:opacity-50"
                >
                  {saving ? "Envoi…" : "Ajouter à la médiathèque"}
                </button>
              </form>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {data.media.map((media) => (
                  <article key={media.id} className="rounded-xl border border-line bg-card p-3">
                    <img
                      src={`/media/${media.id}`}
                      alt={media.altText}
                      className="aspect-video w-full rounded-lg object-cover"
                    />
                    <p className="mt-3 truncate text-sm font-semibold text-ink">{media.filename}</p>
                    <p className="mt-1 text-xs text-muted-ink">
                      {Math.ceil(media.sizeBytes / 1024)} Ko · {media.contentType}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void navigator.clipboard.writeText(`/media/${media.id}`)}
                        className="mt-2 text-xs font-semibold text-brand-text hover:underline"
                      >
                        Copier l’adresse du média
                      </button>
                      <button
                        type="button"
                        disabled={deletingMediaId === media.id}
                        onClick={() => void deleteMedia(media.id)}
                        className="text-xs font-semibold text-danger hover:underline disabled:opacity-50"
                      >
                        {deletingMediaId === media.id ? "Suppression…" : "Supprimer"}
                      </button>
                    </div>
                  </article>
                ))}
                {data.media.length === 0 ? (
                  <p className="text-sm text-muted-ink">Aucune image enregistrée pour le moment.</p>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[minmax(240px,0.72fr)_minmax(0,1.28fr)]">
              <div className="rounded-2xl border border-line bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-ink">
                      {activeTab === "pages" ? "Pages du site" : typeNames[activeTab]}
                    </h2>
                    <p className="mt-1 text-xs text-muted-ink">{entries.length} élément(s)</p>
                  </div>
                  <label className="sr-only" htmlFor="admin-status-filter">
                    Filtrer par statut
                  </label>
                  <select
                    id="admin-status-filter"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value as "all" | Status)}
                    className="max-w-36 rounded-lg border border-line bg-surface px-2 py-2 text-xs text-ink"
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="published">Publiés</option>
                    <option value="draft">Brouillons</option>
                    <option value="archived">Archivés</option>
                  </select>
                  <button
                    type="button"
                    onClick={startNew}
                    className="rounded-lg bg-action px-3 py-2 text-xs font-semibold text-action-ink"
                  >
                    Nouveau
                  </button>
                </div>
                <div className="mt-4 space-y-2">
                  {entries.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() =>
                        void openEntry(activeTab === "pages" ? "page" : "item", entry.id)
                      }
                      className={`w-full rounded-xl border p-3 text-start transition-colors ${selectedId === entry.id ? "border-brand bg-brand/5" : "border-line hover:bg-muted"}`}
                    >
                      <span className="block truncate text-sm font-semibold text-ink">
                        {entry.slug}
                      </span>
                      <span className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-ink">
                        <span>{entry.translationCount}/3 langues</span>
                        <span>
                          {entry.status === "published"
                            ? "Publié"
                            : entry.status === "archived"
                              ? "Archivé"
                              : "Brouillon"}
                        </span>
                      </span>
                    </button>
                  ))}
                  {!loading && entries.length === 0 ? (
                    <p className="rounded-xl bg-muted p-4 text-sm text-muted-ink">
                      Aucun contenu dans cette rubrique.
                    </p>
                  ) : null}
                  {loading ? <p className="p-4 text-sm text-muted-ink">Chargement…</p> : null}
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-card p-5">
                {!draft ? (
                  <div className="flex min-h-64 flex-col items-center justify-center text-center">
                    <h3 className="font-semibold text-ink">Choisis un contenu à modifier</h3>
                    <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-ink">
                      Sélectionne un élément dans la liste ou crée une nouvelle fiche.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={(event) => void save(event)} className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-ink">
                          {draft.id ? "Modifier le contenu" : "Créer un contenu"}
                        </h3>
                        <p className="mt-1 text-xs text-muted-ink">
                          {draft.kind === "page" ? "Page éditoriale" : typeNames[draft.type]}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPreviewOpen(true)}
                          className="rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink hover:bg-muted"
                        >
                          Aperçu
                        </button>
                        <button
                          type="button"
                          onClick={() => setDraft(null)}
                          className="text-sm text-muted-ink hover:text-ink"
                        >
                          Fermer
                        </button>
                      </div>
                    </div>

                    {draft.kind === "item" ? (
                      <label className="block text-sm font-medium text-ink">
                        Catégorie
                        <select
                          value={draft.type}
                          onChange={(event) => updateDraft("type", event.target.value as ItemType)}
                          className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5"
                        >
                          {Object.entries(typeNames).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : null}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-sm font-medium text-ink">
                        Identifiant URL (slug)
                        <input
                          value={draft.slug}
                          onChange={(event) =>
                            updateDraft(
                              "slug",
                              event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                            )
                          }
                          required
                          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                          className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal"
                          placeholder="exemple-de-page"
                        />
                      </label>
                      <label className="block text-sm font-medium text-ink">
                        Ordre d’affichage
                        <input
                          type="number"
                          value={draft.sortOrder}
                          onChange={(event) => updateDraft("sortOrder", Number(event.target.value))}
                          className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal"
                        />
                      </label>
                    </div>

                    {draft.kind === "item" ? (
                      <label className="flex items-center gap-2 text-sm text-ink">
                        <input
                          type="checkbox"
                          checked={draft.featured}
                          onChange={(event) => updateDraft("featured", event.target.checked)}
                        />
                        Mettre en avant
                      </label>
                    ) : null}

                    <div className="flex flex-wrap gap-2 border-b border-line pb-3">
                      {locales.map((locale) => (
                        <button
                          key={locale}
                          type="button"
                          onClick={() => setActiveLocale(locale)}
                          className={`rounded-lg px-3 py-2 text-sm font-semibold ${activeLocale === locale ? "bg-brand/10 text-brand-text" : "text-muted-ink hover:bg-muted"}`}
                        >
                          {localeNames[locale]}
                        </button>
                      ))}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-sm font-medium text-ink">
                        Titre
                        <input
                          value={draft.translations[activeLocale].title}
                          onChange={(event) => updateTranslation("title", event.target.value)}
                          required={activeLocale === "fr"}
                          maxLength={300}
                          className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal"
                        />
                      </label>
                      <label className="block text-sm font-medium text-ink">
                        Surtitre
                        <input
                          value={draft.translations[activeLocale].eyebrow}
                          onChange={(event) => updateTranslation("eyebrow", event.target.value)}
                          maxLength={200}
                          className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal"
                        />
                      </label>
                    </div>
                    {draft.kind === "item" ? (
                      <label className="block text-sm font-medium text-ink">
                        Résumé
                        <textarea
                          value={draft.translations[activeLocale].summary}
                          onChange={(event) => updateTranslation("summary", event.target.value)}
                          rows={2}
                          className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal"
                        />
                      </label>
                    ) : null}
                    <label className="block text-sm font-medium text-ink">
                      Description
                      <textarea
                        value={draft.translations[activeLocale].description}
                        onChange={(event) => updateTranslation("description", event.target.value)}
                        rows={4}
                        required={activeLocale === "fr"}
                        className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal"
                      />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-sm font-medium text-ink">
                        Titre SEO
                        <input
                          value={draft.translations[activeLocale].seoTitle}
                          onChange={(event) => updateTranslation("seoTitle", event.target.value)}
                          maxLength={300}
                          className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal"
                        />
                      </label>
                      <label className="block text-sm font-medium text-ink">
                        Description SEO
                        <textarea
                          value={draft.translations[activeLocale].seoDescription}
                          onChange={(event) =>
                            updateTranslation("seoDescription", event.target.value)
                          }
                          rows={2}
                          maxLength={500}
                          className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-normal"
                        />
                      </label>
                    </div>
                    <section className="space-y-3 rounded-xl border border-line bg-muted/30 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-semibold text-ink">
                            Sections et champs complémentaires
                          </h4>
                          <p className="mt-1 text-xs text-muted-ink">
                            Modifie chaque champ séparément. Les valeurs complexes (listes et
                            objets) restent éditables dans leur propre bloc.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={addContentField}
                          className="rounded-lg border border-line bg-card px-3 py-2 text-xs font-semibold text-ink hover:bg-muted"
                        >
                          Ajouter un champ
                        </button>
                      </div>
                      {contentFields().map((field, index) => (
                        <div
                          key={index}
                          className="grid gap-2 rounded-lg border border-line bg-card p-3 sm:grid-cols-[minmax(120px,0.35fr)_minmax(0,1fr)_auto]"
                        >
                          <label className="text-xs font-semibold text-muted-ink">
                            Clé du champ
                            <input
                              value={field.key}
                              onChange={(event) =>
                                updateContentField(index, { key: event.target.value })
                              }
                              className="mt-1 w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-sm font-normal text-ink"
                            />
                          </label>
                          <label className="text-xs font-semibold text-muted-ink">
                            Valeur (texte ou JSON pour une liste/un objet)
                            <textarea
                              value={field.value}
                              onChange={(event) =>
                                updateContentField(index, { value: event.target.value })
                              }
                              rows={Math.min(6, Math.max(2, field.value.split("\\n").length))}
                              className="mt-1 w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-sm font-normal text-ink"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => removeContentField(index)}
                            aria-label={`Supprimer le champ ${field.key}`}
                            className="self-start rounded-lg px-2 py-2 text-xs font-semibold text-danger hover:bg-danger/5"
                          >
                            Supprimer
                          </button>
                        </div>
                      ))}
                      {contentFields().length === 0 ? (
                        <p className="rounded-lg bg-card p-4 text-sm text-muted-ink">
                          Aucun champ complémentaire. Ajoute un champ pour structurer cette page ou
                          ce contenu.
                        </p>
                      ) : null}
                    </section>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                      <label className="text-sm text-muted-ink">
                        Statut
                        <select
                          value={draft.status}
                          onChange={(event) => updateDraft("status", event.target.value as Status)}
                          className="ml-2 rounded-lg border border-line bg-surface px-2 py-1.5 text-ink"
                        >
                          <option value="draft">Brouillon</option>
                          <option value="published">Publié</option>
                          <option value="archived">Archivé</option>
                        </select>
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void saveContent("draft")}
                          className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink disabled:opacity-50"
                        >
                          Enregistrer en brouillon
                        </button>
                        <button
                          type="submit"
                          disabled={saving}
                          className="rounded-xl bg-action px-4 py-2.5 text-sm font-semibold text-action-ink disabled:opacity-50"
                        >
                          {saving ? "Enregistrement…" : "Enregistrer"}
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
      {previewOpen && draft ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="draft-preview-title"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-text">
                  Aperçu non publié
                </p>
                <h2 id="draft-preview-title" className="mt-1 text-xl font-bold text-ink">
                  {draft.slug || "Nouveau contenu"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink"
              >
                Fermer
              </button>
            </div>
            <article className="mt-6">
              <p className="text-sm font-semibold text-brand-text">
                {draft.translations[activeLocale].eyebrow}
              </p>
              <h1 className="mt-2 text-3xl font-bold text-ink">
                {draft.translations[activeLocale].title || "Titre non renseigné"}
              </h1>
              {draft.translations[activeLocale].summary ? (
                <p className="mt-3 text-lg text-muted-ink">
                  {draft.translations[activeLocale].summary}
                </p>
              ) : null}
              <p className="mt-4 whitespace-pre-wrap leading-relaxed text-ink">
                {draft.translations[activeLocale].description || "Aucune description renseignée."}
              </p>
              <pre className="mt-5 overflow-x-auto rounded-xl bg-muted p-4 text-xs text-ink">
                {draft.translations[activeLocale].content}
              </pre>
            </article>
            <p className="mt-5 border-t border-line pt-4 text-xs text-muted-ink">
              Aperçu privé à cette session. Rien n’est publié avant l’enregistrement avec le statut
              « Publié ».
            </p>
          </div>
        </div>
      ) : null}
    </section>
          </main>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} aria-label="Fermer le menu" />
          <aside role="dialog" aria-modal="true" aria-label="Navigation de l’administration" className="absolute inset-y-0 start-0 flex w-[86vw] max-w-xs flex-col border-e border-line bg-card px-3 py-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <img src="/logo/upk-logo.png" alt="Univers PK" width={216} height={92} className="h-10 max-w-[9rem] object-contain" />
              <button type="button" autoFocus onClick={() => setMobileMenuOpen(false)} className="grid size-10 place-items-center rounded-xl text-muted-ink hover:bg-muted" aria-label="Fermer le menu">×</button>
            </div>
            <div className="mt-5 min-h-0 flex-1 overflow-y-auto pb-4">{navigation(false, () => setMobileMenuOpen(false))}</div>
            <div className="border-t border-line pt-4 text-xs text-muted-ink">Français · English · العربية</div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}

export default function AdminApp() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void fetch("/api/auth/session", { credentials: "same-origin" })
      .then((response) => response.json() as Promise<{ authenticated?: boolean }>)
      .then((result) => {
        if (active) setAuthenticated(result.authenticated === true);
      })
      .catch(() => {
        if (active) setError("Impossible de vérifier la session. Réessaie.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(step === "email" ? "/api/auth/request" : "/api/auth/verify", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(step === "email" ? { email } : { email, code }),
      });
      const result = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error ?? "La demande a échoué.");
      if (step === "email") {
        setStep("code");
        setMessage(result.message ?? "Consulte ta boîte e-mail pour recevoir le code.");
      } else {
        setAuthenticated(true);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    setAuthenticated(false);
    setStep("email");
    setCode("");
    setMessage("Tu es déconnecté.");
  }

  if (checking) {
    return (
      <main className="flex min-h-[80vh] items-center justify-center bg-muted/40 px-5">
        <p className="text-sm text-muted-ink" role="status">
          Vérification de la session…
        </p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-[85vh] items-center justify-center bg-muted/40 px-5 py-12">
        <section className="w-full max-w-md rounded-3xl border border-line bg-card p-7 shadow-xl sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-text">
            Univers PK
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">Accès à l’administration</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-ink">
            {step === "email"
              ? "Saisis ton adresse e-mail administrateur. Nous t’enverrons un code de connexion à usage unique."
              : "Un code à six chiffres a été envoyé si cette adresse est autorisée. Saisis-le pour ouvrir le tableau de bord."}
          </p>
          <form onSubmit={(event) => void submitAuth(event)} className="mt-7 space-y-4">
            {step === "email" ? (
              <label className="block text-sm font-medium text-ink">
                Adresse e-mail
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 font-normal"
                  placeholder="adresse@exemple.com"
                />
              </label>
            ) : (
              <>
                <p className="rounded-xl bg-muted px-4 py-3 text-sm text-ink">{email}</p>
                <label className="block text-sm font-medium text-ink">
                  Code de vérification
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    minLength={6}
                    maxLength={6}
                    required
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-center text-2xl font-semibold tracking-[0.4em]"
                    placeholder="••••••"
                  />
                </label>
              </>
            )}
            {error ? (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            ) : null}
            {message ? (
              <p role="status" className="text-sm text-muted-ink">
                {message}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-action px-4 py-3 font-semibold text-action-ink disabled:opacity-50"
            >
              {busy
                ? "Veuillez patienter…"
                : step === "email"
                  ? "Recevoir mon code"
                  : "Vérifier le code"}
            </button>
            {step === "code" ? (
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setCode("");
                  setError("");
                  setMessage("");
                }}
                className="w-full rounded-xl border border-line px-4 py-3 text-sm font-semibold text-ink"
              >
                Changer d’adresse e-mail
              </button>
            ) : null}
          </form>
        </section>
      </main>
    );
  }

  return <AdminDashboard onLogout={() => void logout()} />;
}
