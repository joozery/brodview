import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/layout";
import { VillaContent, VillaSkeleton } from "@/components/villa";
import { getVilla, getVillas } from "@/lib/content/queries";
import { fmt, locales, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";

export async function generateStaticParams() {
  return (await getVillas()).map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/villas/[slug]">): Promise<Metadata> {
  const villa = await getVilla((await params).slug);
  if (!villa) return {};
  const { lang, t } = await getDictionary();
  const copy = t.villas[villa.slug];
  const description = fmt(t.villaPage.metaDescription, {
    tagline: copy?.tagline ?? "",
    bedrooms: villa.bedrooms,
    guests: villa.maxGuests,
  });
  return {
    title: `${villa.name} | BroadView Properties`,
    description,
    alternates: {
      canonical: localePath(lang, `/villas/${villa.slug}`),
      languages: Object.fromEntries(locales.map((l) => [l, localePath(l, `/villas/${villa.slug}`)])),
    },
    openGraph: { title: villa.name, description, images: [villa.image] },
  };
}

// The header and footer are the same for every villa, so they form a shared shell that is
// prefetched once for all villa links. Only the slug-specific part streams in behind Suspense.
export default function VillaPage({ params }: PageProps<"/[lang]/villas/[slug]">) {
  return (
    <>
      <SiteHeader activeHref="/#villas" bookHref="#booking" />
      <main>
        <Suspense fallback={<VillaSkeleton />}>
          <VillaContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
