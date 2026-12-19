import type { Metadata } from "next";
import { connection } from "next/server";
import { VillaForm } from "@/components/admin/villas/VillaForm";
import { amenityOptions } from "@/components/admin/villas/amenityOptions";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "เพิ่ม Villa" };

export default async function NewVillaPage() {
  await connection();
  await requireAdmin();
  return (
    <>
      <PageHeader title="เพิ่ม Villa" description="กรอกข้อมูล อัปโหลดรูป แล้วกดสร้าง" />
      <VillaForm amenities={amenityOptions} />
    </>
  );
}
