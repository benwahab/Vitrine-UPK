import type { ReactNode } from "react";
import { useI18n } from "~/lib/i18n";

const fieldClass =
  "mt-1.5 w-full rounded-xl border bg-card/70 px-4 py-3 text-sm text-ink placeholder:text-muted-ink/70 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30";

export function Field({
  id,
  label,
  required = false,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  const { t } = useI18n();

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
        {required ? (
          <span className="ml-1 text-brand-text" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="ml-2 text-xs font-normal text-muted-ink">{t("optional")}</span>
        )}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-ink">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function fieldInputClass(hasError: boolean): string {
  return `${fieldClass} ${hasError ? "border-danger" : "border-hairline"}`;
}
