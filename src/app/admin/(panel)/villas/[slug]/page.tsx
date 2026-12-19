import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VillaForm } from "@/components/admin/villas/VillaForm";
import { amenityOptions } from "@/components/admin/villas/amenityOptions";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { getVillaRecord } from "@/lib/admin/data";

export const metadata: Metadata = { title: "แก้ไข Villa" };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditVillaPage({ params, searchParams }: Props) {
  const [{ slug }, { saved }] = await Promise.all([params, searchParams]);
  const villa = await getVillaRecord(slug);
  if (!villa) notFound();

  return (
    <>
      <PageHeader title={villa.name} description={`แก้ไขข้อมูล Villa · /villas/${villa.slug}`} />
      {/* key: a rename redirects here with a new slug, so start the form fresh */}
      <VillaForm key={villa.slug} villa={villa} amenities={amenityOptions} justSaved={saved === "1"} />
    </>
  );
}
