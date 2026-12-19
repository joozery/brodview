import { io } from "next/cache";
import { cache } from "react";
import type { Filter } from "mongodb";
import { defaultSettings, defaultVillaRecords } from "@/lib/content/defaults";
import { normalizeVilla, type EditableSection } from "@/lib/content/queries";
import type { SiteSettings, VillaRecord } from "@/lib/content/types";
import type { Locale } from "@/i18n/config";
import { getDb } from "@/lib/db/mongo";
import { adminsCollection, requireAdmin } from "./auth";
import {
  BOOKING_STATUSES,
  type AdminRow,
  type BookingRow,
  type BookingStatus,
} from "./types";

/* Live (uncached) reads for the admin panel. */

/**
 * Runs a query alongside the session check instead of after it, saving a database round trip.
 * The result is only returned once the session is confirmed; otherwise requireAdmin redirects.
 */
async function authed<T>(query: () => Promise<T>): Promise<T> {
  await io(); // these reads are per request: keep them (and the driver's clock reads) out of prerendering
  const [, result] = await Promise.all([requireAdmin(), query()]);
  return result;
}

type BookingDoc = Omit<BookingRow, "id" | "createdAt" | "status"> & {
  createdAt: Date;
  status?: BookingStatus;
};

export async function listBookings(status?: string): Promise<BookingRow[]> {
  const filter: Filter<BookingDoc> =
    status && (BOOKING_STATUSES as readonly string[]).includes(status)
      ? { status: status as BookingStatus }
      : {};
  const docs = await authed(() =>
    getDb().then((db) =>
      db
        .collection<BookingDoc>("bookings")
        .find(filter)
        .sort({ createdAt: -1 })
        .limit(500)
        .toArray(),
    ),
  );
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

/** Memoised per request: the sidebar badge and the dashboard share one count. */
export const bookingCounts = cache(
  async (): Promise<Record<BookingStatus | "all", number>> => {
    const rows = await authed(() =>
      getDb().then((db) =>
        db
          .collection("bookings")
          .aggregate<{ _id: BookingStatus | null; n: number }>([
            { $group: { _id: "$status", n: { $sum: 1 } } },
          ])
          .toArray(),
      ),
    );
    const counts = { all: 0, new: 0, contacted: 0, confirmed: 0, cancelled: 0 };
    for (const r of rows) {
      counts[r._id ?? "new"] += r.n;
      counts.all += r.n;
    }
    return counts;
  },
);

/** Every villa, drafts included. Falls back to the built-in list until the first save. */
export async function listVillaRecords(): Promise<VillaRecord[]> {
  const docs = await authed(() =>
    getDb().then((db) =>
      db
        .collection<VillaRecord>("villas")
        .find({}, { projection: { _id: 0 } })
        .sort({ order: 1, name: 1 })
        .toArray(),
    ),
  );
  return docs.length ? docs.map(normalizeVilla) : defaultVillaRecords;
}

export async function getVillaRecord(slug: string) {
  return (await listVillaRecords()).find((v) => v.slug === slug);
}

export async function getSettingsLive(): Promise<SiteSettings> {
  const doc = await authed(() =>
    getDb().then((db) =>
      db
        .collection<{ _id: string } & Partial<SiteSettings>>("content")
        .findOne({ _id: "settings" }),
    ),
  );
  return {
    contact: { ...defaultSettings.contact, ...doc?.contact },
    socials: doc?.socials ?? defaultSettings.socials,
  };
}

/** Saved text edits for one section and language (undefined when the section uses the built-in text). */
export async function getSectionOverride(
  lang: Locale,
  section: EditableSection,
): Promise<unknown> {
  const doc = await authed(() =>
    getDb().then((db) =>
      db
        .collection<{ _id: string } & Record<string, unknown>>("content")
        .findOne(
          { _id: `dictionary:${lang}` },
          { projection: { [section]: 1 } },
        ),
    ),
  );
  return doc?.[section];
}

export async function listAdmins(): Promise<AdminRow[]> {
  const docs = await authed(() =>
    adminsCollection().then((col) =>
      col
        .find({}, { projection: { passwordHash: 0 } })
        .sort({ createdAt: 1 })
        .toArray(),
    ),
  );
  return docs.map((d) => ({
    id: d._id.toHexString(),
    username: d.username,
    name: d.name,
    createdAt: d.createdAt.toISOString(),
    lastLoginAt: d.lastLoginAt?.toISOString() ?? null,
  }));
}
