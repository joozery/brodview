import type { AmenityKey, SocialPlatform } from "@/data/site";
import type { Locale } from "@/i18n/config";

/** Villa text that changes per language. */
export type VillaCopy = { tagline: string; description: string[] };

/** A villa as stored in MongoDB (`villas` collection). Image fields hold R2 paths like "/images/units/x/01.webp". */
export type VillaRecord = {
  slug: string;
  name: string;
  unit: string;
  image: string;
  gallery: string[];
  bedrooms: number;
  bathrooms: number;
  size?: number;
  maxGuests: number;
  amenities: AmenityKey[];
  order: number;
  published: boolean;
  copy: Partial<Record<Locale, VillaCopy>>;
};

export type ContactSettings = {
  phone: string;
  email: string;
  website: string;
  mapUrl: string;
};

export type SocialLink = { platform: SocialPlatform; label: string; href: string };

/** Site-wide settings (`content` collection, _id "settings"). */
export type SiteSettings = {
  contact: ContactSettings;
  socials: SocialLink[];
};

/** Public contact details, with the tel: link derived from the phone number. */
export type Contact = ContactSettings & { phoneHref: string };
