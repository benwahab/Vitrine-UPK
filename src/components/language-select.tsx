import { useI18n } from "~/lib/i18n";
import { locales, type Locale } from "~/lib/locale";

const names: Record<Locale, string> = { fr: "FR", en: "EN", ar: "ع" };
const labels = { fr: "Choisir la langue", en: "Choose language", ar: "اختر اللغة" };

export function LanguageSelect() {
  const { locale, setLocale } = useI18n();
  return (
    <select
      aria-label={labels[locale]}
      value={locale}
      onChange={(event) => setLocale(event.target.value as Locale)}
      className="h-9 cursor-pointer appearance-none rounded-full border border-hairline bg-surface px-3 text-center text-xs font-bold text-ink"
    >
      {locales.map((value) => (
        <option key={value} value={value}>
          {names[value]}
        </option>
      ))}
    </select>
  );
}
