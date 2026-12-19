import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings/SettingsForm";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { getSettingsLive } from "@/lib/admin/data";

export const metadata: Metadata = { title: "ข้อมูลติดต่อ" };

export default async function SettingsPage() {
  const settings = await getSettingsLive();
  return (
    <>
      <PageHeader title="ข้อมูลติดต่อ" description="เบอร์โทร อีเมล แผนที่ และลิงก์โซเชียลที่แสดงทั่วทั้งเว็บ" />
      <SettingsForm settings={settings} />
    </>
  );
}
