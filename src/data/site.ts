import {
  Anchor,
  Dumbbell,
  Gem,
  Leaf,
  MapPin,
  Plane,
  Sailboat,
  ShieldCheck,
  SquareParking,
  Umbrella,
  Utensils,
  WavesLadder,
  Wifi,
} from "lucide-react";
import { asset } from "@/lib/assets";

/* ---------- Types ---------- */

export { villas, getVilla, amenityIcons, type Villa, type AmenityKey } from "./villas";

export type SocialPlatform = "facebook" | "instagram" | "youtube" | "tiktok";

/* ---------- Site-wide ---------- */

export const navLinks = [
  { key: "home", href: "/#home" },
  { key: "villas", href: "/#villas" },
  { key: "facilities", href: "/#facilities" },
  { key: "about", href: "/#about" },
  { key: "location", href: "/#location" },
  { key: "contact", href: "/#contact" },
] as const;

export const contact = {
  phone: "+66 86 341 0682",
  phoneHref: "tel:+66863410682",
  email: "bookings@broadview-properties.com",
  website: "https://www.broadview-properties.com",
  mapUrl: "https://maps.google.com/?q=Royal+Phuket+Marina,+Thepkasattri+Rd,+Koh+Kaew,+Phuket",
};

export const socials: { platform: SocialPlatform; label: string; href: string }[] = [
  { platform: "facebook", label: "Facebook", href: "https://facebook.com" },
  { platform: "instagram", label: "Instagram", href: "https://instagram.com" },
  { platform: "youtube", label: "YouTube", href: "https://youtube.com" },
  { platform: "tiktok", label: "TikTok", href: "https://tiktok.com" },
];

/* ---------- Hero ---------- */

// Muted loop cut from the unit tour video (logo intro/outro trimmed)
export const heroVideo = { src: "/videos/hero.mp4", poster: "/videos/hero-poster.jpg" };

/* ---------- About ---------- */

export const aboutFeatures = [
  { icon: Gem, key: "luxury" },
  { icon: Leaf, key: "privacy" },
  { icon: MapPin, key: "location" },
] as const;

/* ---------- Facilities ---------- */

// Building facilities from the fact sheet
export const facilities = [
  { icon: WavesLadder, key: "pool" },
  { icon: Dumbbell, key: "gym" },
  { icon: ShieldCheck, key: "security" },
  { icon: SquareParking, key: "parking" },
  { icon: Utensils, key: "restaurants" },
  { icon: Wifi, key: "wifi" },
] as const;

/* ---------- Island experience ---------- */

export const experiences = [
  { key: "beach", image: asset("/images/exp-beach-v2.webp") },
  { key: "dining", image: asset("/images/exp-dining-v2.webp") },
  { key: "marina", image: asset("/images/exp-marina-v2.webp") },
] as const;

/* ---------- Location ---------- */

export const attractions = [
  { icon: Anchor, key: "marina", minutes: 2 },
  { icon: Umbrella, key: "bangTao", minutes: 10 },
  { icon: Sailboat, key: "surin", minutes: 12 },
  { icon: Plane, key: "airport", minutes: 25 },
] as const;
