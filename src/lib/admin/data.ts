import type { Filter } from "mongodb";
import { defaultSettings, defaultVillaRecords } from "@/lib/content/defaults";
import { normalizeVilla, type EditableSection } from "@/lib/content/queries";
import type { SiteSettings, VillaRecord } from "@/lib/content/types";
import type { Locale } from "@/i18n/config";
import { getDb } from "@/lib/db/mongo";
import { adminsCollection, requireAdmin } from "./auth";
import { BOOKING_STATUSES, type AdminRow, type BookingRow, type BookingStatus } from "./types";

/* Live (uncached) reads for the admin panel. Each checks the session first. */

type BookingDoc = Omit<BookingRow, "id" | "createdAt" | "status"> & { createdAt: Date; status?: BookingStatus };

export async function listBookings(status?: string): Promise<BookingRow[]> {
  await requireAdmin();
  const filter: Filter<BookingDoc> =
    status && (BOOKING_STATUSES as readonly string[]).includes(status) ? { status: status as BookingStatus } : {};
  const docs = await (await getDb()).collection<BookingDoc>("bookings").find(filter).sort({ createdAt: -1 }).limit(500).toArray();
  return docs.map((d) => ({
    id: d._id.toHexString(),
    name: d.name,
    email: d.email,
    phone: d.phone ?? "",
    checkIn: d.checkIn,
    checkOut: d.checkOut,
    nights: d.nights,
    guests: d.guests,
    villa: d.villa ?? null,
    message: d.message ?? "",
    lang: d.lang,
    status: d.status ?? "new",
    createdAt: d.createdAt.toISOString(),
  }));
}

export async function bookingCounts(): Promise<Record<BookingStatus | "all", number>> {
  await requireAdmin();
  const rows = await (await getDb())
    .collection("bookings")
    .aggregate<{ _id: BookingStatus | null; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }])
    .toArray();
  const counts = { all: 0, new: 0, contacted: 0, confirmed: 0, cancelled: 0 };
  for (const r of rows) {
    counts[r._id ?? "new"] += r.n;
    counts.all += r.n;
  }
  return counts;
}

/** Every villa, drafts included. Falls back to the built-in list until the first save. */
export async function listVillaRecords(): Promise<VillaRecord[]> {
  await requireAdmin();
  const docs = await (await getDb())
    .collection<VillaRecord>("villas")
    .find({}, { projection: { _id: 0 } })
    .sort({ order: 1, name: 1 })
    .toArray();
  return docs.length ? docs.map(normalizeVilla) : defaultVillaRecords;
}

export async function getVillaRecord(slug: string) {
  return (await listVillaRecords()).find((v) => v.slug === slug);
}

export async function getSettingsLive(): Promise<SiteSettings> {
  await requireAdmin();
  const doc = await (await getDb()).collection<{ _id: string } & Partial<SiteSettings>>("content").findOne({ _id: "settings" });
  return {
    contact: { ...defaultSettings.contact, ...doc?.contact },
    socials: doc?.socials ?? defaultSettings.socials,
  };
}

/** Saved text edits for one section and language (undefined when the section uses the built-in text). */
export async function getSectionOverride(lang: Locale, section: EditableSection): Promise<unknown> {
  await requireAdmin();
  const doc = await (await getDb())
    .collection<{ _id: string } & Record<string, unknown>>("content")
    .findOne({ _id: `dictionary:${lang}` }, { projection: { [section]: 1 } });
  return doc?.[section];
}

export async function listAdmins(): Promise<AdminRow[]> {
  await requireAdmin();
  const docs = await (await adminsCollection()).find({}, { projection: { passwordHash: 0 } }).sort({ createdAt: 1 }).toArray();
  return docs.map((d) => ({
    id: d._id.toHexString(),
    username: d.username,
    name: d.name,
    createdAt: d.createdAt.toISOString(),
    lastLoginAt: d.lastLoginAt?.toISOString() ?? null,
  }));
}
