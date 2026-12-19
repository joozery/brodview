import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { loadDictionary } from "@/lib/content/queries";
import { hasLocale, type Locale } from "./config";

/** Current locale from the `[lang]` root segment (Server Components only). */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!value || !hasLocale(value)) notFound();
  return value;
}

/** Dictionary for the current locale, with text edited in the admin panel (Server Components only). */
export async function getDictionary() {
  const locale = await getLocale();
  return { lang: locale, t: await loadDictionary(locale) };
}
