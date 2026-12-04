"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@radix-ui/themes";
import { ArrowRight, Pause, Play } from "lucide-react";
import { heroVideo } from "@/data/site";
import { Eyebrow, PageContainer } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import s from "./Hero.module.css";

export function Hero() {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  // people who ask for reduced motion get the still poster until they press play
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) videoRef.current?.pause();
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  };

  return (
    <section id="home" className={s.hero}>
      <video
        ref={videoRef}
        className={s.heroVideo}
        src={heroVideo.src}
        poster={heroVideo.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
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

      <button
        type="button"
        className={s.heroPause}
        onClick={toggle}
        aria-label={playing ? t.hero.pauseVideo : t.hero.playVideo}
        aria-pressed={!playing}
      >
        {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
      </button>
    </section>
  );
}
