import { cacheLife, cacheTag } from "next/cache";
import type { Villa } from "@/data/villas";
import type { Locale } from "@/i18n/config";
import { dictionaries, type Dictionary } from "@/i18n/dictionaries";
import { asset } from "@/lib/assets";
import { getDb, isMongoConfigured } from "@/lib/db/mongo";
import { defaultSettings, defaultVillaRecords } from "./defaults";
import { mergeDefined } from "./merge";
import type { Contact, SiteSettings, VillaRecord } from "./types";

/** Cache tags: the admin panel expires these after every save. */
export const TAGS = { villas: "villas", settings: "settings", dictionary: "dictionary" } as const;

/** Dictionary sections the admin can edit. Villa copy is edited with each villa instead. */
export type EditableSection = Exclude<keyof Dictionary, "villas">;

const toUrl = (path: string) => (path.startsWith("/") ? asset(path) : path);

/**
 * Loads from MongoDB, falling back to the built-in content when the database is unset or down.
 * A fallback is only cached for a minute, so a short outage doesn't stick for weeks.
 */
async function fromDb<T>(load: () => Promise<T | null>, fallback: T, label: string): Promise<T> {
  if (!isMongoConfigured()) return fallback;
  try {
    const value = await load();
    cacheLife("max");
    return value ?? fallback;
  } catch (error) {
    console.error(`[content] Failed to load ${label}, using defaults`, error);
    cacheLife("minutes");
    return fallback;
  }
}

/* ---------- Villas ---------- */

async function loadVillaRecords(): Promise<VillaRecord[]> {
  "use cache";
  cacheTag(TAGS.villas);
  return fromDb(
    async () => {
      const docs = await (await getDb())
        .collection<VillaRecord>("villas")
        .find({}, { projection: { _id: 0 } })
        .sort({ order: 1, name: 1 })
        .toArray();
      return docs.length ? docs.map(normalizeVilla) : null;
    },
    defaultVillaRecords,
    "villas",
  );
}

/** Fills fields older records (seeded before the admin panel) may lack. */
export function normalizeVilla(doc: Partial<VillaRecord>): VillaRecord {
  return {
    slug: doc.slug ?? "",
    name: doc.name ?? "",
    unit: doc.unit ?? "",
    image: doc.image ?? "",
    gallery: doc.gallery ?? [],
    bedrooms: doc.bedrooms ?? 0,
    bathrooms: doc.bathrooms ?? 0,
    size: doc.size || undefined,
    maxGuests: doc.maxGuests ?? 1,
    amenities: doc.amenities ?? [],
    order: doc.order ?? 0,
    published: doc.published ?? true,
    copy: doc.copy ?? defaultVillaRecords.find((d) => d.slug === doc.slug)?.copy ?? {},
  };
}

const toVilla = (r: VillaRecord): Villa => ({
  slug: r.slug,
  name: r.name,
  unit: r.unit,
  image: toUrl(r.image),
  gallery: r.gallery.map(toUrl),
  bedrooms: r.bedrooms,
  bathrooms: r.bathrooms,
  size: r.size,
  maxGuests: r.maxGuests,
  amenities: r.amenities,
});

/** Published villas, in display order. */
export async function getVillas(): Promise<Villa[]> {
  return (await loadVillaRecords()).filter((r) => r.published && r.image).map(toVilla);
}

export async function getVilla(slug: string): Promise<Villa | undefined> {
  return (await getVillas()).find((v) => v.slug === slug);
}

/* ---------- Settings ---------- */

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(TAGS.settings);
  return fromDb(
    async () => {
      const doc = await (await getDb()).collection<{ _id: string }>("content").findOne({ _id: "settings" });
      if (!doc) return null;
      const { contact, socials } = doc as Partial<SiteSettings>;
      return {
        contact: { ...defaultSettings.contact, ...contact },
        socials: Array.isArray(socials) ? socials : defaultSettings.socials,
      };
    },
    defaultSettings,
    "settings",
  );
}

export async function getContact(): Promise<Contact> {
  const { contact } = await getSettings();
  return { ...contact, phoneHref: `tel:${contact.phone.replace(/[^\d+]/g, "")}` };
}

/* ---------- Dictionaries ---------- */

/** Text edits saved in the admin panel, per section (`content` collection, _id "dictionary:<lang>"). */
async function loadDictionaryOverrides(lang: Locale): Promise<Partial<Record<EditableSection, unknown>>> {
  "use cache";
  cacheTag(TAGS.dictionary);
  return fromDb(
    async () => {
      const doc = await (await getDb())
        .collection<{ _id: string }>("content")
        .findOne({ _id: `dictionary:${lang}` }, { projection: { _id: 0 } });
      return doc as Partial<Record<EditableSection, unknown>> | null;
    },
    {},
    `dictionary:${lang}`,
  );
}

/** Built-in dictionary with the admin's text edits and villa copy applied. */
export async function loadDictionary(lang: Locale): Promise<Dictionary> {
  const [overrides, records] = await Promise.all([loadDictionaryOverrides(lang), loadVillaRecords()]);
  const base = dictionaries[lang];
  const merged = mergeDefined(base, { ...overrides, villas: undefined });
  const villas: Dictionary["villas"] = { ...base.villas };
  for (const r of records) {
    const copy = r.copy[lang] ?? r.copy.en;
    if (copy) villas[r.slug] = copy;
  }
  return { ...merged, villas };
}
