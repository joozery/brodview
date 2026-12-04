"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@radix-ui/themes";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { heroSlides } from "@/data/site";
import { Eyebrow, PageContainer } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import s from "./Hero.module.css";

const AUTOPLAY_MS = 7000;
const pad = (n: number) => String(n).padStart(2, "0");

export function Hero() {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const total = heroSlides.length;

  const go = useCallback((dir: 1 | -1) => setIndex((i) => (i + dir + total) % total), [total]);

  // restart the timer whenever the slide changes (also after a manual click)
  useEffect(() => {
    const id = setInterval(() => go(1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [go, index]);

  return (
    <section id="home" className={s.hero}>
      {heroSlides.map((src, i) => (
        <div key={src} className={i === index ? `${s.heroSlide} ${s.heroSlideActive}` : s.heroSlide} aria-hidden={i !== index}>
          <Image src={src} alt={t.hero.slideAlts[i] ?? ""} fill priority={i === 0} sizes="100vw" />
        </div>
      ))}
      <div className={s.heroShade} />

      <PageContainer>
        <div className={s.heroContent}>
          <Eyebrow light>{t.hero.eyebrow}</Eyebrow>
          <h1 className={s.heroTitle}>
            {t.hero.titleA}
            <em>{t.hero.titleB}</em>
          </h1>
          <p className={s.heroLead}>
            {t.hero.lead}
          </p>
          <div className={s.heroButtons}>
            <Button asChild size="3" radius="full">
              <a href="#villas">
                {t.hero.viewVillas} <ArrowRight size={16} />
              </a>
            </Button>
            <a href="#experience" className={s.ghostDarkBtn}>
              <span className={s.playDot}>
                <Play size={10} fill="currentColor" />
              </span>
              {t.hero.watchVideo}
            </a>
          </div>
        </div>
      </PageContainer>

      <div className={s.heroControls}>
        <div className={s.heroCounter} aria-live="polite">
          <div className={s.heroProgress}>
            <span style={{ width: `${((index + 1) / total) * 100}%` }} />
          </div>
          {pad(index + 1)} / {pad(total)}
        </div>
        <div className={s.heroArrows}>
          <button type="button" className={s.heroArrow} onClick={() => go(-1)} aria-label={t.hero.prevSlide}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" className={s.heroArrow} onClick={() => go(1)} aria-label={t.hero.nextSlide}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
