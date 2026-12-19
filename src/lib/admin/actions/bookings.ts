"use server";

import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db/mongo";
import { requireAdmin } from "../auth";
import { BOOKING_STATUSES, type BookingStatus } from "../types";

export async function setBookingStatus(id: string, status: BookingStatus) {
  await requireAdmin();
  if (!ObjectId.isValid(id) || !BOOKING_STATUSES.includes(status)) return;
  await (await getDb())
    .collection("bookings")
    .updateOne({ _id: new ObjectId(id) }, { $set: { status, updatedAt: new Date() } });
  revalidatePath("/admin", "layout");
}

export async function deleteBooking(id: string) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return;
  await (await getDb()).collection("bookings").deleteOne({ _id: new ObjectId(id) });
  revalidatePath("/admin", "layout");
}
