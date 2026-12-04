import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BedDouble, Users } from "lucide-react";
import { thb, villas } from "@/data/villas";
import { Eyebrow, PageContainer, SectionTitle } from "@/components/ui";
import { fmt, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import s from "./Villa.module.css";

export async function OtherVillas({ currentSlug }: { currentSlug: string }) {
  const { lang, t } = await getDictionary();
  const p = t.villaPage;
  const others = villas.filter((v) => v.slug !== currentSlug).slice(0, 3);

  return (
    <section className={s.others}>
      <PageContainer>
        <div className={s.othersHead}>
          <div>
            <Eyebrow line>{p.othersEyebrow}</Eyebrow>
            <SectionTitle style={{ marginTop: 8 }}>{p.othersTitle}</SectionTitle>
          </div>
          <Link href={localePath(lang, "/villas")} className={s.textLink}>
            {p.othersAll} <ArrowRight size={15} />
          </Link>
        </div>

        <div className={s.othersGrid}>
          {others.map((v) => (
            <Link key={v.slug} href={localePath(lang, `/villas/${v.slug}`)} className={s.otherCard}>
              <span className={s.otherImage}>
                <Image src={v.image} alt="" fill sizes="(max-width: 767px) 100vw, 360px" />
              </span>
              <span className={s.otherBody}>
                <span className={s.otherName}>{v.name}</span>
                <span className={s.otherMeta}>
                  <BedDouble size={14} /> {fmt(t.villaCard.bedrooms, { n: v.bedrooms })} <Users size={14} /> {fmt(t.villaCard.upTo, { n: v.maxGuests })}
                </span>
                <span className={s.otherPrice}>
                  {t.villaCard.from} <strong>฿{thb.format(v.price)}</strong> {t.villaCard.perNight}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
