import { useEffect, useState } from "react";

export type PublicPage = {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  content: Record<string, unknown>;
};
export type PublicItem = {
  id: string;
  type: "activity" | "solution" | "project" | "news";
  slug: string;
  title: string;
  summary: string;
  description: string;
  featured: boolean;
  content: Record<string, unknown>;
};

export function usePublicContent() {
  const [pages, setPages] = useState<PublicPage[]>([]);
  const [items, setItems] = useState<PublicItem[]>([]);
  useEffect(() => {
    let active = true;
    fetch("/api/public/content?locale=fr")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { pages?: PublicPage[]; items?: PublicItem[] } | null) => {
        if (!active || !data) return;
        setPages(data.pages ?? []);
        setItems(data.items ?? []);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  return { pages, items };
}
export function publicPage(pages: PublicPage[], slug: string) {
  return pages.find((page) => page.slug === slug);
}

/** Editable page copy with a source-code fallback. */
export function publicPageText(page: PublicPage | undefined, key: string, fallback: string): string {
  const value = page?.content[key];
  return typeof value === "string" && value.trim() ? value : fallback;
}
