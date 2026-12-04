"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { villas } from "@/data/villas";
import { Eyebrow, PageContainer, SectionTitle } from "@/components/ui";
import { fmt, localePath } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import { useCarousel } from "./useCarousel";
import { VillaCard } from "./VillaCard";
import s from "./Villas.module.css";

export function Villas() {
  const { lang, t } = useI18n();
  const carousel = useCarousel(villas.length);

  return (
    <section id="villas" className={s.villas} aria-roledescription="carousel" aria-label={t.villasSection.carouselLabel}>
      <PageContainer>
        <div className={s.sectionHead}>
          <div>
            <Eyebrow line>{t.villasSection.eyebrow}</Eyebrow>
            <SectionTitle style={{ marginTop: 8 }}>{t.villasSection.title}</SectionTitle>
          </div>
          {carousel.pages > 1 && (
          <div className={s.controls}>
            <span className={s.counter} aria-hidden>
              {String(carousel.index + 1).padStart(2, "0")}
              <span> / {String(carousel.pages).padStart(2, "0")}</span>
            </span>
            <button type="button" className={s.arrow} onClick={carousel.prev} disabled={!carousel.canPrev} aria-label={t.villasSection.prev}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" className={s.arrow} onClick={carousel.next} disabled={!carousel.canNext} aria-label={t.villasSection.next}>
              <ChevronRight size={20} />
            </button>
          </div>
          )}
        </div>

        <div className={s.villaTrack} {...carousel.trackProps}>
          {villas.map((villa) => (
            <VillaCard key={villa.slug} villa={villa} />
          ))}
        </div>

        {carousel.pages > 1 && (
          <div className={s.dots}>
            {Array.from({ length: carousel.pages }, (_, i) => (
              <button
                key={i}
                type="button"
                className={i === carousel.index ? `${s.dot} ${s.dotActive}` : s.dot}
                onClick={() => carousel.goTo(i)}
                aria-label={fmt(t.villasSection.goTo, { n: i + 1 })}
                aria-current={i === carousel.index}
              />
            ))}
          </div>
        )}

        <div className={s.viewAllRow}>
          <Link href={localePath(lang, "/villas")} className={s.viewAll}>
            {t.villasPage.viewAll} <ArrowRight size={16} />
          </Link>
        </div>
      </PageContainer>
    </section>
  );
}
