import { APP_URL } from "~/content/site";

export function AnnouncementBar() {
  return (
    <div className="border-b border-hairline">
      <div className="mx-auto flex max-w-[var(--upk-container)] flex-wrap items-center justify-center gap-x-2 gap-y-1 px-5 py-2 text-[0.72rem] text-muted-ink">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
        <span>Une première solution numérique est déjà en service.</span>
        <a
          href={APP_URL}
          className="font-semibold text-ink underline-offset-4 transition-colors hover:text-brand-text hover:underline"
          rel="noreferrer"
        >
          Ouvrir l&apos;application
          <span aria-hidden="true"> →</span>
        </a>
      </div>
    </div>
  );
}
