"use client";

import { createContext, useContext } from "react";
import type { Villa } from "@/data/villas";
import type { Contact } from "@/lib/content/types";
import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries";

type I18nValue = { lang: Locale; t: Dictionary; villas: Villa[]; contact: Contact };

const I18nContext = createContext<I18nValue | null>(null);

/** Locale, dictionary and the site data that Client Components need (villas, contact). */
export function I18nProvider({ children, ...value }: I18nValue & { children: React.ReactNode }) {
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Locale, dictionary, villas and contact details in Client Components. */
export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>");
  return value;
}
