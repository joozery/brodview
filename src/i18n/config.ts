export const locales = ["en", "th", "zh"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

/** BCP 47 tag for `<html lang>`: "zh" is Simplified Chinese. */
export const htmlLang: Record<string, string> = { en: "en", th: "th", zh: "zh-Hans" };

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/**
 * Prefix an app path with the locale.
 * "/" -> "/th", "/#villas" -> "/th#villas", "/villas/marina" -> "/th/villas/marina"
 */
export function localePath(lang: Locale, path: string) {
  if (path === "/" || path === "") return `/${lang}`;
  if (path.startsWith("/#")) return `/${lang}${path.slice(1)}`;
  return `/${lang}${path}`;
}

/** Fill `{name}` placeholders in a dictionary string. */
export function fmt(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}
