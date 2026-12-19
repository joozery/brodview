import type { Metadata } from "next";
import Link from "next/link";
import { BookingList } from "@/components/admin/bookings/BookingList";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { bookingCounts, listBookings } from "@/lib/admin/data";
import { BOOKING_STATUSES, bookingStatusLabel } from "@/lib/admin/types";
import s from "@/components/admin/admin.module.css";

export const metadata: Metadata = { title: "การจอง" };

type Props = { searchParams: Promise<{ status?: string }> };

export default async function BookingsPage({ searchParams }: Props) {
  const { status } = await searchParams;
  const [bookings, counts] = await Promise.all([listBookings(status), bookingCounts()]);
  const tabs = [{ key: undefined, label: "ทั้งหมด", n: counts.all }, ...BOOKING_STATUSES.map((k) => ({ key: k, label: bookingStatusLabel[k], n: counts[k] }))];

  return (
    <>
      <PageHeader title="การจอง" description="คำขอจองและข้อความติดต่อจากหน้าเว็บ เปลี่ยนสถานะเพื่อติดตามงานได้" />
      <nav className={s.tabs} aria-label="กรองตามสถานะ">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.key ? `/admin/bookings?status=${t.key}` : "/admin/bookings"}
            className={s.tab}
            aria-current={status === t.key || (!status && !t.key) ? "page" : undefined}
          >
            {t.label} ({t.n})
          </Link>
        ))}
      </nav>
      <BookingList bookings={bookings} />
    </>
  );
}
