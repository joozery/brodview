import Image from "next/image";
import Link from "next/link";
import { Bath, BedDouble, ChevronRight, MapPin, Ruler, Users } from "lucide-react";
import { thb, type Villa } from "@/data/villas";
import { PageContainer } from "@/components/ui";
import { fmt, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import s from "./Villa.module.css";

export async function VillaHero({ villa }: { villa: Villa }) {
  const { lang, t } = await getDictionary();
  const p = t.villaPage;
  const specs = [
    { icon: BedDouble, text: fmt(t.villaCard.bedrooms, { n: villa.bedrooms }) },
    { icon: Bath, text: fmt(t.villaCard.bathrooms, { n: villa.bathrooms }) },
    ...(villa.size ? [{ icon: Ruler, text: fmt(t.villaCard.sqm, { n: villa.size }) }] : []),
    { icon: Users, text: fmt(p.specGuests, { n: villa.maxGuests }) },
  ];

  return (
    <section className={s.hero}>
      <Image src={villa.image} alt={villa.name} fill priority sizes="100vw" className={s.heroImage} />
      <div className={s.heroShade} />

      <PageContainer>
        <div className={s.heroContent}>
          <nav aria-label={p.breadcrumb} className={s.breadcrumb}>
            <Link href={localePath(lang, "/")}>{p.home}</Link>
            <ChevronRight size={14} aria-hidden />
            <Link href={localePath(lang, "/villas")}>{p.villas}</Link>
            <ChevronRight size={14} aria-hidden />
            <span aria-current="page">{villa.name}</span>
          </nav>

          <p className={s.heroLocation}>
            <MapPin size={15} /> {t.contact.address}
          </p>
          <h1 className={s.heroTitle}>{villa.name}</h1>
          <p className={s.heroTagline}>{t.villas[villa.slug]?.tagline}</p>

          <div className={s.heroBottom}>
            <ul className={s.heroSpecs}>
              {specs.map(({ icon: Icon, text }) => (
                <li key={text}>
                  <Icon size={16} /> {text}
                </li>
              ))}
            </ul>
            <div className={s.heroPrice}>
              <span>{p.from}</span>
              <strong>฿{thb.format(villa.price)}</strong>
              <span>{p.perNight}</span>
              {villa.monthlyPrice && <small>{fmt(p.monthly, { price: thb.format(villa.monthlyPrice) })}</small>}
            </div>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
