import { notFound } from "next/navigation";
import { PageContainer } from "@/components/ui";
import { getVilla } from "@/lib/content/queries";
import { BookingCard } from "./BookingCard";
import { MobileBookBar } from "./MobileBookBar";
import { OtherVillas } from "./OtherVillas";
import { VillaDetails } from "./VillaDetails";
import { VillaGallery } from "./VillaGallery";
import { VillaHero } from "./VillaHero";
import s from "./Villa.module.css";

/** Everything on the villa page that depends on the URL slug. Rendered inside <Suspense>. */
export async function VillaContent({ params }: { params: Promise<{ slug: string }> }) {
  const villa = await getVilla((await params).slug);
  if (!villa) notFound();

  return (
    <>
      <VillaHero villa={villa} />

      <div className={s.body}>
        <PageContainer>
          <VillaGallery images={[villa.image, ...villa.gallery]} name={villa.name} />

          <div className={s.layout}>
            <div className={s.main}>
              <VillaDetails villa={villa} />
            </div>
            <div style={{ paddingTop: 36, height: "100%" }}>
              <BookingCard villa={villa} />
            </div>
          </div>
        </PageContainer>
      </div>

      <OtherVillas currentSlug={villa.slug} />
      <MobileBookBar villa={villa} />
    </>
  );
}
