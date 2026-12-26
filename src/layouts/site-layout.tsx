import type { ReactNode } from "react";
import { AnnouncementBar } from "~/components/announcement-bar";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Intro } from "~/components/intro";
import { I18nProvider, useI18n } from "~/lib/i18n";

function SkipLink() {
  const { t } = useI18n();

  return (
    <a
      href="#contenu"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-ink"
    >
      {t("skip")}
    </a>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <div className="flex min-h-dvh flex-col">
        <Intro />
        <SkipLink />
        <AnnouncementBar />
        <Header />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </I18nProvider>
  );
}
