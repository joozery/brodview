/** Result every admin form action returns; `at` makes repeat messages re-render. */
export type ActionState = { ok?: boolean; message?: string; at?: number };

export const initialActionState: ActionState = {};

export const done = (message: string): ActionState => ({ ok: true, message, at: Date.now() });
export const failed = (message: string): ActionState => ({ ok: false, message, at: Date.now() });

export const BOOKING_STATUSES = ["new", "contacted", "confirmed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const bookingStatusLabel: Record<BookingStatus, string> = {
  new: "ใหม่",
  contacted: "ติดต่อแล้ว",
  confirmed: "ยืนยันแล้ว",
  cancelled: "ยกเลิก",
};

export type BookingRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  villa: string | null;
  message: string;
  lang: string;
  status: BookingStatus;
  createdAt: string;
};

export type AdminRow = { id: string; username: string; name: string; createdAt: string; lastLoginAt: string | null };
