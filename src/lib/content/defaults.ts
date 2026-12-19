import { contact as staticContact, socials as staticSocials } from "@/data/site";
import { villas as staticVillas } from "@/data/villas";
import { locales } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import type { SiteSettings, VillaRecord } from "./types";

/** Strips the R2 base URL so records always hold "/images/..." paths. */
export function toAssetPath(url: string) {
  const base = (process.env.NEXT_PUBLIC_ASSET_URL ?? "").replace(/\/$/, "");
  return base && url.startsWith(base) ? url.slice(base.length) : url;
}

/** The villas hard-coded in src/data, used until the database has any. */
export const defaultVillaRecords: VillaRecord[] = staticVillas.map((v, order) => ({
  slug: v.slug,
  name: v.name,
  unit: v.unit,
  image: toAssetPath(v.image),
  gallery: v.gallery.map(toAssetPath),
  bedrooms: v.bedrooms,
  bathrooms: v.bathrooms,
  size: v.size,
  maxGuests: v.maxGuests,
  amenities: v.amenities,
  order,
  published: true,
  copy: Object.fromEntries(locales.map((l) => [l, dictionaries[l].villas[v.slug]]).filter(([, c]) => c)),
}));

export const defaultSettings: SiteSettings = {
  contact: {
    phone: staticContact.phone,
    email: staticContact.email,
    website: staticContact.website,
    mapUrl: staticContact.mapUrl,
  },
  socials: staticSocials,
};
