import { Mail, Phone } from "lucide-react";
import type { Villa } from "@/data/villas";
import { BookingForm } from "@/components/booking";
import { getDictionary } from "@/i18n/server";
import { getContact } from "@/lib/content/queries";
import s from "./Villa.module.css";

export async function BookingCard({ villa }: { villa: Villa }) {
  const [{ t }, contact] = await Promise.all([getDictionary(), getContact()]);
  return (
    <aside id="booking" className={s.bookingCard} aria-labelledby="booking-title">
      <div className={s.bookingHead}>
        <h2 id="booking-title" className={s.bookingTitle}>
          {t.villaPage.bookTitle}
        </h2>
        <p className={s.bookingLead}>{villa.name}</p>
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
