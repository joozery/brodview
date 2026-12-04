import Link from "next/link";
import { ArrowRight, Bath, BedDouble, Check, Ruler, Users } from "lucide-react";
import { amenityIcons, type Villa } from "@/data/villas";
import { localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { BodyText, Eyebrow, SectionTitle } from "@/components/ui";
import s from "./Villa.module.css";

export async function VillaDetails({ villa }: { villa: Villa }) {
  const { lang, t } = await getDictionary();
  const p = t.villaPage;
  const facts = [
    { icon: BedDouble, value: villa.bedrooms, label: p.facts.bedrooms },
    { icon: Bath, value: villa.bathrooms, label: p.facts.bathrooms },
    ...(villa.size ? [{ icon: Ruler, value: villa.size, label: p.facts.size }] : []),
    { icon: Users, value: villa.maxGuests, label: p.facts.guests },
  ];

  return (
    <>
      <section className={s.block}>
        <Eyebrow line>{p.aboutEyebrow}</Eyebrow>
        <SectionTitle as="h2" style={{ margin: "10px 0 16px" }}>
          {p.aboutTitle}
        </SectionTitle>
        <div className={s.prose}>
          {(t.villas[villa.slug]?.description ?? []).map((para) => (
            <BodyText key={para.slice(0, 24)}>{para}</BodyText>
          ))}
        </div>

        <ul className={s.facts}>
          {facts.map(({ icon: Icon, value, label }) => (
            <li key={label}>
              <Icon size={22} strokeWidth={1.4} />
              <strong>{value}</strong>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.block}>
        <Eyebrow line>{p.amenitiesEyebrow}</Eyebrow>
        <SectionTitle as="h2" style={{ margin: "10px 0 20px" }}>
          {p.amenitiesTitle}
        </SectionTitle>
        <ul className={s.amenities}>
          {villa.amenities.map((key) => {
            const Icon = amenityIcons[key];
            return (
              <li key={key}>
                <span className={s.amenityIcon}>
                  <Icon size={18} strokeWidth={1.5} />
                </span>
                {t.amenities[key]}
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.block}>
        <Eyebrow line>{p.locationEyebrow}</Eyebrow>
        <SectionTitle as="h2" style={{ margin: "10px 0 20px" }}>
          {p.locationTitle}
        </SectionTitle>
        <ul className={s.nearby}>
          {p.lifestyle.map((line) => (
            <li key={line}>
              <Check size={18} strokeWidth={1.8} />
              <span>{line}</span>
            </li>
          ))}
        </ul>
        <Link href={localePath(lang, "/#location")} className={s.textLink}>
          {p.seeMap} <ArrowRight size={15} />
        </Link>
      </section>
    </>
  );
}
