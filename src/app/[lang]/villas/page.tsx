import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/layout";
import { Inquiry } from "@/components/sections";
import { PageContainer } from "@/components/ui";
import { VillaList, VillasBanner } from "@/components/villa-list";
import { locales, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import s from "@/components/villa-list/VillaList.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getDictionary();
  return {
    title: t.villasPage.metaTitle,
    description: t.villasPage.metaDescription,
    alternates: {
      canonical: localePath(lang, "/villas"),
      languages: Object.fromEntries(locales.map((l) => [l, localePath(l, "/villas")])),
    },
  };
}

export default function VillasPage() {
  return (
    <>
      <SiteHeader activeHref="/#villas" />
      <main>
        <VillasBanner />
        <section className={s.section}>
          <PageContainer>
            <VillaList />
          </PageContainer>
        </section>
        <Inquiry />
      </main>
      <SiteFooter />
    </>
  );
}
