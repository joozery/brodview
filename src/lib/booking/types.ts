export type BookingField = "name" | "email" | "phone" | "checkIn" | "checkOut" | "guests" | "villa" | "message";

export type BookingState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<BookingField, string>>;
  /** Submitted values, sent back on error so the form can be refilled */
  values?: Partial<Record<BookingField, string>>;
};

export const initialBookingState: BookingState = { status: "idle" };
