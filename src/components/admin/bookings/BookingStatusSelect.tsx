"use client";

import { useOptimistic, useTransition } from "react";
import { Select } from "@radix-ui/themes";
import { setBookingStatus } from "@/lib/admin/actions/bookings";
import { BOOKING_STATUSES, bookingStatusLabel, type BookingStatus } from "@/lib/admin/types";

export const statusColor: Record<BookingStatus, "amber" | "blue" | "green" | "gray"> = {
  new: "amber",
  contacted: "blue",
  confirmed: "green",
  cancelled: "gray",
};

export function BookingStatusSelect({ id, status }: { id: string; status: BookingStatus }) {
  const [optimistic, setOptimistic] = useOptimistic(status);
  const [, startTransition] = useTransition();

  return (
    <Select.Root
      value={optimistic}
      size="1"
      onValueChange={(value) =>
        startTransition(async () => {
          setOptimistic(value as BookingStatus);
          await setBookingStatus(id, value as BookingStatus);
        })
      }
    >
      <Select.Trigger variant="soft" color={statusColor[optimistic]} aria-label="สถานะ" />
      <Select.Content position="popper">
        {BOOKING_STATUSES.map((s) => (
          <Select.Item key={s} value={s}>
            {bookingStatusLabel[s]}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  );
}
