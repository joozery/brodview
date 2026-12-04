import { Mail, Phone } from "lucide-react";
import { contact } from "@/data/site";
import { thb, type Villa } from "@/data/villas";
import { fmt } from "@/i18n/config";
import { BookingForm } from "@/components/booking";
import { getDictionary } from "@/i18n/server";
import s from "./Villa.module.css";

export async function BookingCard({ villa }: { villa: Villa }) {
  const { t } = await getDictionary();
  return (
    <aside id="booking" className={s.bookingCard} aria-labelledby="booking-title">
      <div className={s.bookingHead}>
        <h2 id="booking-title" className={s.bookingTitle}>
          {t.villaPage.bookTitle}
        </h2>
        <p className={s.bookingPrice}>
          <strong>฿{thb.format(villa.price)}</strong> {t.villaPage.perNight}
          {villa.monthlyPrice && (
            <span className={s.bookingMonthly}>{fmt(t.villaPage.monthly, { price: thb.format(villa.monthlyPrice) })}</span>
          )}
        </p>
      </div>

      <BookingForm villa={villa} layout="stack" />

      <div className={s.bookingContact}>
        <span>{t.villaPage.preferTalk}</span>
        <a href={contact.phoneHref}>
          <Phone size={14} /> {contact.phone}
        </a>
        <a href={`mailto:${contact.email}`}>
          <Mail size={14} /> {contact.email}
        </a>
      </div>
    </aside>
  );
}
