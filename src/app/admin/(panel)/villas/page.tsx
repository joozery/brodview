import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@radix-ui/themes";
import { Plus } from "lucide-react";
import { VillaTable } from "@/components/admin/villas/VillaTable";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { listVillaRecords } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Villa" };

export default async function VillasAdminPage() {
  const villas = await listVillaRecords();
  return (
    <>
      <PageHeader title="Villa" description="เพิ่ม แก้ไข จัดลำดับ หรือซ่อน Villa ที่แสดงบนเว็บ">
        <Button asChild>
          <Link href="/admin/villas/new">
            <Plus size={16} /> เพิ่ม Villa
          </Link>
        </Button>
      </PageHeader>
      <VillaTable villas={villas} />
    </>
  );
}
