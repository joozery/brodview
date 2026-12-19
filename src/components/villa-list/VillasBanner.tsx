import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PageContainer } from "@/components/ui";
import { localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import s from "./VillaList.module.css";
import { asset } from "@/lib/assets";

export async function VillasBanner() {
  const { lang, t } = await getDictionary();

  return (
    <section className={s.banner}>
      <Image src={asset("/images/hero-v2.webp")} alt="" fill priority sizes="100vw" className={s.bannerImage} />
      <div className={s.bannerShade} />
      <PageContainer>
        <div className={s.bannerContent}>
          <nav aria-label={t.villaPage.breadcrumb} className={s.breadcrumb}>
            <Link href={localePath(lang, "/")}>{t.villaPage.home}</Link>
            <ChevronRight size={14} aria-hidden />
            <span aria-current="page">{t.villasPage.title}</span>
          </nav>
          <p className={s.bannerEyebrow}>{t.villasPage.eyebrow}</p>
          <h1 className={s.bannerTitle}>{t.villasPage.title}</h1>
          <p className={s.bannerLead}>{t.villasPage.lead}</p>
        </div>
      </PageContainer>
    </section>
  );
}
