import type { Villa } from "@/data/villas";
import { fmt } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { BookingField, BookingState } from "./types";

export type BookingRequest = {
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  villa: Villa | undefined;
  message: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

function str(formData: FormData, key: string, max: number) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function parseDate(value: string) {
  if (!DATE_RE.test(value)) return null;
  const d = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function validateBooking(
  formData: FormData,
  m: Dictionary["booking"],
  villas: Villa[],
): { ok: true; data: BookingRequest } | { ok: false; state: BookingState } {
  const values = {
    name: str(formData, "name", 100),
    email: str(formData, "email", 200),
    phone: str(formData, "phone", 40),
    checkIn: str(formData, "checkIn", 10),
    checkOut: str(formData, "checkOut", 10),
    guests: str(formData, "guests", 3),
    villa: str(formData, "villa", 60),
    message: str(formData, "message", 2000),
  } satisfies Record<BookingField, string>;

  const errors: Partial<Record<BookingField, string>> = {};

  if (values.name.length < 2) errors.name = m.nameRequired;
  if (!EMAIL_RE.test(values.email)) errors.email = m.emailInvalid;
  if (values.phone && !/^[+\d][\d\s()-]{5,}$/.test(values.phone)) errors.phone = m.phoneInvalid;

  const villa = values.villa ? villas.find((v) => v.slug === values.villa) : undefined;
  if (values.villa && !villa) errors.villa = m.villaInvalid;

  // compare against "yesterday" in UTC so guests in any time zone can pick their local today
  const today = new Date(Date.now() - DAY_MS);
  today.setUTCHours(0, 0, 0, 0);
  const checkIn = parseDate(values.checkIn);
  const checkOut = parseDate(values.checkOut);
  if (!checkIn) errors.checkIn = m.checkInRequired;
  else if (checkIn < today) errors.checkIn = m.checkInPast;
  if (!checkOut) errors.checkOut = m.checkOutRequired;
  else if (checkIn && checkOut <= checkIn) errors.checkOut = m.checkOutAfter;

  const nights = checkIn && checkOut ? Math.round((checkOut.getTime() - checkIn.getTime()) / DAY_MS) : 0;
  if (!errors.checkOut && nights > 90) errors.checkOut = m.stayTooLong;

  const guests = Number(values.guests);
  if (!Number.isInteger(guests) || guests < 1) errors.guests = m.guestsRequired;
  else if (villa && guests > villa.maxGuests) errors.guests = fmt(m.guestsMax, { villa: villa.name, n: villa.maxGuests });
  else if (guests > 20) errors.guests = m.groupTooLarge;

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      state: { status: "error", message: m.checkFields, fieldErrors: errors, values },
    };
  }

  return {
    ok: true,
    data: {
      name: values.name,
      email: values.email,
      phone: values.phone,
      checkIn: values.checkIn,
      checkOut: values.checkOut,
      nights,
      guests,
      villa,
      message: values.message,
    },
  };
}
