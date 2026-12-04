import type { Locale } from "../config";
import en, { type Dictionary } from "./en";
import th from "./th";
import zh from "./zh";

export type { Dictionary };

export const dictionaries: Record<Locale, Dictionary> = { en, th, zh };
