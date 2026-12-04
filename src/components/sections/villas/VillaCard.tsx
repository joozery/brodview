"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bath, BedDouble, Ruler, Users } from "lucide-react";
import { thb, type Villa } from "@/data/villas";
import { fmt, localePath } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import s from "./Villas.module.css";

export function VillaCard({ villa }: { villa: Villa }) {
  const { lang, t } = useI18n();
  const c = t.villaCard;

  return (
    <article className={s.villaCard}>
      <div className={s.villaImage}>
        <Image
          src={villa.image}
          alt={villa.name}
          fill
          draggable={false}
          sizes="(max-width: 640px) 86vw, (max-width: 1024px) 50vw, 380px"
        />
        <span className={s.guestsBadge}>
          <Users size={13} /> {fmt(c.upTo, { n: villa.maxGuests })}
        </span>
      </div>

      <div className={s.villaBody}>
        <h3 className={s.villaName}>
          {/* stretched link: the whole card opens the villa page */}
          <Link href={localePath(lang, `/villas/${villa.slug}`)} className={s.cardLink} draggable={false}>
            {villa.name}
          </Link>
        </h3>
        <p className={s.villaTagline}>{t.villas[villa.slug]?.tagline}</p>
        <div className={s.villaSpecs}>
          <span>
            <BedDouble size={14} /> {fmt(c.bedrooms, { n: villa.bedrooms })}
          </span>
          <span>
            <Bath size={14} /> {fmt(c.bathrooms, { n: villa.bathrooms })}
          </span>
          {villa.size && (
            <span>
              <Ruler size={14} /> {fmt(c.sqm, { n: villa.size })}
            </span>
          )}
        </div>
        <div className={s.villaFooter}>
          <span className={s.villaPrice}>
            {c.from} <strong>฿{thb.format(villa.price)}</strong> {c.perNight}
          </span>
          <span className={s.circleBtn} aria-hidden>
            <ArrowRight size={15} />
          </span>
        </div>
      </div>
    </article>
  );
}
