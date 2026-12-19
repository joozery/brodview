import Image from "next/image";
import { Mail, Phone } from "lucide-react";
import { Eyebrow, PageContainer } from "@/components/ui";
import { BookingForm } from "@/components/booking";
import { getDictionary } from "@/i18n/server";
import { getContact } from "@/lib/content/queries";
import s from "./Inquiry.module.css";
import { asset } from "@/lib/assets";

export async function Inquiry() {
  const [{ t }, contact] = await Promise.all([getDictionary(), getContact()]);
  return (
    <section id="contact" className={s.inquiry}>
      <div className={s.inquiryBg}>
        <Image src={asset("/images/inquiry-v2.webp")} alt="" fill sizes="100vw" />
      </div>
      <PageContainer>
        <div className={s.inquiryGrid}>
          <div>
            <Eyebrow line>{t.inquiry.eyebrow}</Eyebrow>
            <h2 className={s.inquiryTitle}>{t.inquiry.title}</h2>
            <p className={s.inquiryLead}>{t.inquiry.lead}</p>
            <div className={s.inquiryContacts}>
              <a href={contact.phoneHref} className={s.inquiryContact}>
                <span className={s.inquiryContactIcon}>
                  <Phone size={15} fill="currentColor" strokeWidth={0} />
                </span>
                {contact.phone}
              </a>
              <a href={`mailto:${contact.email}`} className={s.inquiryContact}>
                <span className={s.inquiryContactIcon}>
                  <Mail size={15} />
                </span>
                {contact.email}
              </a>
            </div>
          </div>
          <div className={s.formCard}>
            <BookingForm layout="grid" />
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
