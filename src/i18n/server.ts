import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { hasLocale, type Locale } from "./config";
import { dictionaries } from "./dictionaries";

/** Current locale from the `[lang]` root segment (Server Components only). */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!value || !hasLocale(value)) notFound();
  return value;
}

/** Dictionary for the current locale (Server Components only). */
export async function getDictionary() {
  const locale = await getLocale();
  return { lang: locale, t: dictionaries[locale] };
}
