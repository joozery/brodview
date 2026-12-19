import Image from "next/image";
import { ArrowUpRight, CarFront, MapPin } from "lucide-react";
import { attractions } from "@/data/site";
import { BodyText, Eyebrow, OutlineLink, PageContainer, SectionTitle } from "@/components/ui";
import { getDictionary } from "@/i18n/server";
import { getContact } from "@/lib/content/queries";
import s from "./Location.module.css";
import { asset } from "@/lib/assets";

const maxMinutes = Math.max(...attractions.map((a) => a.minutes));

export async function Location() {
  const [{ t }, contact] = await Promise.all([getDictionary(), getContact()]);
  return (
    <section id="location" className={s.location}>
      <PageContainer>
        <div className={s.head}>
          <div className={s.headTitle}>
            <Eyebrow line>{t.location.eyebrow}</Eyebrow>
            <SectionTitle>
              {t.location.titleA}
              <br />
              {t.location.titleB}
            </SectionTitle>
          </div>
          <div className={s.headText}>
            <BodyText>{t.location.body}</BodyText>
            <OutlineLink href={contact.mapUrl} target="_blank" rel="noreferrer">
              <MapPin size={16} /> {t.location.mapLink} <ArrowUpRight size={16} />
            </OutlineLink>
          </div>
        </div>

        <div className={s.mapCard}>
          <div className={s.map}>
            <Image
              src={asset("/images/map-v2.webp")}
              alt={t.location.mapAlt}
              fill
              sizes="(max-width: 1023px) 100vw, 1136px"
            />

            <div className={s.pin}>
              <span className={s.pinPulse} aria-hidden />
              <span className={s.pinDot}>
                <MapPin size={18} strokeWidth={2.2} />
              </span>
              <span className={s.pinLabel}>
                <strong>BroadView Properties</strong>
                {t.contact.addressFull}
              </span>
            </div>
          </div>

          <aside className={s.panel} aria-labelledby="nearby-title">
            <div className={s.panelHead}>
              <h3 id="nearby-title" className={s.panelTitle}>
                {t.location.nearby}
              </h3>
              <span className={s.panelNote}>
                <CarFront size={14} /> {t.location.byCar}
              </span>
            </div>

            <ul className={s.list}>
              {attractions.map(({ icon: Icon, key, minutes }) => (
                <li key={key} className={s.item}>
                  <span className={s.itemIcon}>
                    <Icon size={18} strokeWidth={1.6} />
                  </span>
                  <span className={s.itemBody}>
                    <span className={s.itemName}>{t.location.attractions[key]}</span>
                    <span className={s.itemBar} aria-hidden>
                      <span style={{ width: `${Math.max(8, (minutes / maxMinutes) * 100)}%` }} />
                    </span>
                  </span>
                  <span className={s.itemTime}>
                    {minutes}
                    <small>{t.location.min}</small>
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </PageContainer>
    </section>
  );
}
