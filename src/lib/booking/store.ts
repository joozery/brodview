import type { Locale } from "@/i18n/config";
import { getDb, isMongoConfigured } from "@/lib/db/mongo";
import type { BookingRequest } from "./validate";

export type StoreResult = { ok: true; id?: string; skipped?: boolean } | { ok: false };

/** Saves a booking request to MongoDB. Skipped (not an error) when MONGODB_URI is unset. */
export async function saveBooking(booking: BookingRequest, lang: Locale, ip: string): Promise<StoreResult> {
  if (!isMongoConfigured()) return { ok: true, skipped: true };
  try {
    const db = await getDb();
    const { villa, ...rest } = booking;
    const res = await db.collection("bookings").insertOne({
      ...rest,
      villa: villa?.name ?? null,
      lang,
      ip,
      status: "new",
      createdAt: new Date(),
    });
    return { ok: true, id: res.insertedId.toHexString() };
  } catch (error) {
    console.error("[booking] Failed to save to MongoDB", error);
    return { ok: false };
  }
}
