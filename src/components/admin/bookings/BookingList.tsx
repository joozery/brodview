import { Text } from "@radix-ui/themes";
import { Inbox, Trash2 } from "lucide-react";
import { deleteBooking } from "@/lib/admin/actions/bookings";
import type { BookingRow } from "@/lib/admin/types";
import { ConfirmButton } from "../ui/ConfirmButton";
import { BookingStatusSelect } from "./BookingStatusSelect";
import s from "../admin.module.css";

const dateFmt = new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bangkok" });

const day = (iso: string) => (iso ? dateFmt.format(new Date(`${iso}T00:00:00`)) : "-");

export function BookingList({ bookings }: { bookings: BookingRow[] }) {
  if (bookings.length === 0) {
    return (
      <div className={s.panel} style={{ textAlign: "center", padding: 48 }}>
        <Inbox size={28} className={s.muted} />
        <Text as="p" color="gray" mt="2">
          ยังไม่มีรายการจอง
        </Text>
      </div>
    );
  }

  return (
    <div>
      {bookings.map((b) => (
        <article key={b.id} className={s.bookingCard}>
          <div>
            <Text as="div" weight="medium" size="3">
              {b.name}
            </Text>
            <Text as="div" size="2" color="gray">
              <a href={`mailto:${b.email}`}>{b.email}</a>
              {b.phone && (
                <>
                  {" · "}
                  <a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`}>{b.phone}</a>
                </>
              )}
            </Text>
            <Text as="div" size="1" color="gray" mt="1">
              ส่งเมื่อ {dateTimeFmt.format(new Date(b.createdAt))} · ภาษา {b.lang.toUpperCase()}
            </Text>
          </div>

          <dl>
            <dt>Villa</dt>
            <dd>{b.villa ?? "ไม่ระบุ (ฟอร์มติดต่อ)"}</dd>
            <dt>วันที่</dt>
            <dd>
              {day(b.checkIn)} – {day(b.checkOut)} ({b.nights} คืน)
            </dd>
            <dt>ผู้เข้าพัก</dt>
            <dd>{b.guests} คน</dd>
          </dl>

          <div className={s.bookingSide}>
            <BookingStatusSelect id={b.id} status={b.status} />
            <ConfirmButton
              size="1"
              variant="ghost"
              title="ลบรายการจองนี้?"
              description={`รายการของ ${b.name} จะถูกลบถาวร กู้คืนไม่ได้`}
              onConfirm={deleteBooking.bind(null, b.id)}
            >
              <Trash2 size={14} /> ลบ
            </ConfirmButton>
          </div>

          {b.message && <p className={s.bookingMessage}>{b.message}</p>}
        </article>
      ))}
    </div>
  );
}
