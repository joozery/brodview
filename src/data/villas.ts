import {
  Bath,
  ChefHat,
  Dumbbell,
  Fence,
  Sailboat,
  ShieldCheck,
  Sofa,
  SquareParking,
  Tv,
  WashingMachine,
  WavesLadder,
  Wifi,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { asset } from "@/lib/assets";

/* ---------- Amenities ---------- */

export const amenityIcons = {
  pool: WavesLadder,
  gym: Dumbbell,
  security: ShieldCheck,
  parking: SquareParking,
  wifi: Wifi,
  furnished: Sofa,
  kitchen: ChefHat,
  washer: WashingMachine,
  ac: Wind,
  tv: Tv,
  bathtub: Bath,
  marinaView: Sailboat,
  terrace: Fence,
} satisfies Record<string, LucideIcon>;

/** Labels live in the dictionaries under `amenities`. */
export type AmenityKey = keyof typeof amenityIcons;

/* ---------- Units ----------
   Source: "Royal Phuket Marina – At a Glance" fact sheet + unit photo albums
   (public/broadview villa/mc11a, mc31c, mc35b). */

export type Villa = {
  slug: string;
  /** Brand name, same in every language. Tagline and description live in the dictionaries under `villas[slug]`. */
  name: string;
  /** Building and unit number, e.g. "Baan Talay · 1C" */
  unit: string;
  /** Card / hero image */
  image: string;
  /** Extra photos for the detail page gallery */
  gallery: string[];
  bedrooms: number;
  bathrooms: number;
  /** Living area in m². The fact sheet only gives 129–179 m² for all units, so it's left out until confirmed. */
  size?: number;
  maxGuests: number;
  amenities: AmenityKey[];
};

const photos = (slug: string, count: number) =>
  Array.from({ length: count }, (_, i) => asset(`/images/units/${slug}/${String(i + 1).padStart(2, "0")}.webp`));

const shared: AmenityKey[] = ["pool", "gym", "security", "parking", "wifi", "furnished"];

const unit = (v: Omit<Villa, "image" | "gallery">, photoCount: number): Villa => {
  const [image, ...gallery] = photos(v.slug, photoCount);
  return { ...v, image, gallery };
};

/** Built-in villas: the starting content until villas are edited in the admin panel (see lib/content). */
export const villas: Villa[] = [
  unit(
    {
      slug: "baan-tongsai-1a",
      name: "Baan Tongsai 1A",
      unit: "Baan Tongsai · 1A",
      bedrooms: 2,
      bathrooms: 2,
      // TODO: confirm max guests per unit (assumed 2 per bedroom)
      maxGuests: 4,
      amenities: [...shared, "marinaView", "terrace", "kitchen", "washer", "ac", "tv", "bathtub"],
    },
    24,
  ),
  unit(
    {
      slug: "baan-talay-1c",
      name: "Baan Talay 1C",
      unit: "Baan Talay · 1C",
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      amenities: [...shared, "marinaView", "terrace", "kitchen", "ac", "tv", "bathtub"],
    },
    24,
  ),
  unit(
    {
      slug: "baan-talay-penthouse-5b",
      name: "Baan Talay Penthouse 5B",
      unit: "Baan Talay · Penthouse 5B",
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      amenities: [...shared, "kitchen", "washer", "ac", "tv", "bathtub"],
    },
    21,
  ),
];

