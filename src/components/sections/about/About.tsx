import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { aboutFeatures } from "@/data/site";
import { BodyText, Eyebrow, OutlineLink, PageContainer, SectionTitle } from "@/components/ui";
import { getDictionary } from "@/i18n/server";
import s from "./About.module.css";
import { asset } from "@/lib/assets";

export async function About() {
  const { t } = await getDictionary();
  return (
    <section id="about" className={s.about}>
      <PageContainer>
        <div className={s.aboutGrid}>
          <div className={s.aboutText}>
            <Eyebrow line>{t.about.eyebrow}</Eyebrow>
            <SectionTitle>
              {t.about.titleA}
              <br />
              {t.about.titleB}
            </SectionTitle>
            <BodyText>{t.about.body}</BodyText>
            <OutlineLink href="#villas">
              {t.about.learnMore} <ArrowRight size={16} />
            </OutlineLink>
          </div>

          <div className={s.aboutImage}>
            <div className={s.aboutImageInner}>
              <Image src={asset("/images/about-v2.webp")} alt={t.about.imageAlt} fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 30vw" />
            </div>
          </div>

          <div className={s.aboutFeatures}>
            {aboutFeatures.map(({ icon: Icon, key }) => (
              <div key={key} className={s.aboutFeature}>
                <Icon className={s.goldIcon} size={30} strokeWidth={1.2} />
                <h3 className={s.featureTitle}>{t.about.features[key].label}</h3>
                <p className={s.featureDesc}>{t.about.features[key].desc}</p>
              </div>
            ))}
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
