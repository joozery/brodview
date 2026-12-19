import Link from "next/link";
import { Text } from "@radix-ui/themes";
import { BookingList } from "@/components/admin/bookings/BookingList";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Panel } from "@/components/admin/ui/Panel";
import { bookingCounts, listBookings, listVillaRecords } from "@/lib/admin/data";
import s from "@/components/admin/admin.module.css";

export default async function DashboardPage() {
  const [counts, recent, villas] = await Promise.all([bookingCounts(), listBookings("new"), listVillaRecords()]);
  const stats = [
    { label: "การจองใหม่ (รอติดต่อ)", value: counts.new, href: "/admin/bookings?status=new" },
    { label: "ยืนยันแล้ว", value: counts.confirmed, href: "/admin/bookings?status=confirmed" },
    { label: "การจองทั้งหมด", value: counts.all, href: "/admin/bookings" },
    { label: "Villa ที่แสดงบนเว็บ", value: villas.filter((v) => v.published).length, href: "/admin/villas" },
  ];

  return (
    <>
      <PageHeader title="ภาพรวม" description="สรุปการจองและเนื้อหาบนเว็บ" />
      <div className={s.grid4}>
        {stats.map((st) => (
          <Link key={st.label} href={st.href} className={s.stat}>
            <Text size="2" color="gray">
              {st.label}
            </Text>
            <span className={s.statValue}>{st.value}</span>
          </Link>
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        <Panel title="การจองใหม่ที่ยังไม่ได้ติดต่อ" className={s.stack}>
          <BookingList bookings={recent.slice(0, 5)} />
          {recent.length > 5 && (
            <Link href="/admin/bookings?status=new" className={s.muted}>
              ดูทั้งหมด {recent.length} รายการ →
            </Link>
          )}
        </Panel>
      </div>
    </>
  );
}
