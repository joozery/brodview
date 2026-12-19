import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { experiences } from "@/data/site";
import { Accent, BodyText, Eyebrow, OutlineLink, SectionTitle } from "@/components/ui";
import { getDictionary } from "@/i18n/server";
import s from "./Experience.module.css";
import { asset } from "@/lib/assets";

export async function Experience() {
  const { t } = await getDictionary();
  return (
    <section id="experience" className={s.experience}>
      <div className={s.experienceImage}>
        <Image src={asset("/images/lifestyle-v2.webp")} alt={t.experience.imageAlt} fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 34vw" />
      </div>

      <div className={s.experienceText}>
        <Eyebrow line>{t.experience.eyebrow}</Eyebrow>
        <SectionTitle>
          {t.experience.titleA}
          <br />
          <Accent tone="ink">{t.experience.accentA}</Accent>
          <Accent>{t.experience.accentB}</Accent>
        </SectionTitle>
        <BodyText size="sm">{t.experience.body}</BodyText>
        <OutlineLink href="#location">
          {t.experience.cta} <ArrowRight size={16} />
        </OutlineLink>
      </div>

      <div className={s.experienceTiles}>
        {experiences.map(({ key, image }) => {
          const tile = t.experience.tiles[key];
          return (
          <div key={key} className={s.expTile}>
            <Image src={image} alt={`${tile.title} ${tile.subtitle}`} fill sizes="(max-width: 1024px) 33vw, 14vw" />
            <span className={s.expLabel}>
              {tile.title}
              <br />
              {tile.subtitle}
            </span>
          </div>
          );
        })}
      </div>
    </section>
  );
}
