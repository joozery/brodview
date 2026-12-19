"use client";

import { useRouter } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import s from "./Header.module.css";

const labels: Record<Locale, { short: string; name: string }> = {
  en: { short: "EN", name: "English" },
  th: { short: "TH", name: "ภาษาไทย" },
  zh: { short: "中文", name: "简体中文" },
};

/** Switches the `/[lang]` prefix of the current URL, keeping the page, hash and scroll position. */
export function LanguageToggle({ className }: { className?: string }) {
  const { lang, t } = useI18n();
  const router = useRouter();

  // Read the path on click instead of with usePathname(): the hook would make the header
  // dynamic and break regenerating villa pages after an admin edit.
  const switchTo = (next: Locale) => {
    if (next === lang) return;
    const rest = window.location.pathname.replace(new RegExp(`^/${lang}(?=/|$)`), "");
    router.replace(`/${next}${rest}${window.location.hash}`, { scroll: false });
  };

  return (
    <div className={className ? `${s.lang} ${className}` : s.lang} role="group" aria-label={t.nav.language} data-lang={lang}>
      <span className={s.langThumb} aria-hidden />
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          className={s.langBtn}
          aria-pressed={lang === code}
          aria-label={labels[code].name}
          onClick={() => switchTo(code)}
        >
          {labels[code].short}
        </button>
      ))}
    </div>
  );
}
