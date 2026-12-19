"use server";

import { headers } from "next/headers";
import { defaultLocale, fmt, hasLocale } from "@/i18n/config";
import { getContact, getVillas, loadDictionary } from "@/lib/content/queries";
import { sendBookingEmail } from "./email";
import { saveBooking } from "./store";
import { isRateLimited } from "./rate-limit";
import type { BookingField, BookingState } from "./types";
import { validateBooking } from "./validate";

const FIELDS: BookingField[] = ["name", "email", "phone", "checkIn", "checkOut", "guests", "villa", "message"];

export async function submitBooking(_prev: BookingState, formData: FormData): Promise<BookingState> {
  // root params aren't available in Server Actions, so the form sends its locale
  const langValue = String(formData.get("lang") ?? "");
  const lang = hasLocale(langValue) ? langValue : defaultLocale;
  const formKind = formData.get("formKind") === "villa" ? "villa" : "contact";
  const [dict, villas, contact] = await Promise.all([loadDictionary(lang), getVillas(), getContact()]);
  const m = dict.booking;

  const values = Object.fromEntries(FIELDS.map((k) => [k, String(formData.get(k) ?? "").slice(0, 2000)]));

  // Honeypot: real visitors never see or fill this field.
  if (formData.get("website")) {
    return { status: "success", message: fmt(m.success, { name: "", email: "" }) };
  }

  const validation = validateBooking(formData, m, villas);
  if (!validation.ok) return validation.state;
  const booking = validation.data;

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (isRateLimited(ip)) {
    return { status: "error", message: fmt(m.rateLimited, { email: contact.email }), values };
  }

  // Save first so the request is kept even if the email fails; fail only if both fail.
  const [saved, result] = await Promise.all([
    saveBooking(booking, lang, ip),
    sendBookingEmail(booking, lang, formKind),
  ]);
  if (!result.ok && !(saved.ok && !saved.skipped)) {
    return { status: "error", message: fmt(m.sendFailed, { email: contact.email, phone: contact.phone }), values };
  }

  const firstName = booking.name.split(" ")[0];
  return {
    status: "success",
    message: booking.villa
      ? fmt(m.successVilla, { name: firstName, villa: booking.villa.name, email: booking.email })
      : fmt(m.success, { name: firstName, email: booking.email }),
  };
}
