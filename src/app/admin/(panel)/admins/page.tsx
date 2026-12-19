import type { Metadata } from "next";
import { AdminCard } from "@/components/admin/admins/AdminCard";
import { CreateAdminDialog } from "@/components/admin/admins/CreateAdminDialog";
import { MyAccount } from "@/components/admin/admins/MyAccount";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { requireAdmin } from "@/lib/admin/auth";
import { listAdmins } from "@/lib/admin/data";
import s from "@/components/admin/admins/Admins.module.css";

export const metadata: Metadata = { title: "จัดการแอดมิน" };

export default async function AdminsPage() {
  const [me, admins] = await Promise.all([requireAdmin(), listAdmins()]);
  // your own card first, then the others in the order they were added
  const sorted = [...admins].sort((a, b) => Number(b.id === me.id) - Number(a.id === me.id));

  return (
    <>
      <PageHeader title="จัดการแอดมิน" description="บัญชีที่เข้าระบบหลังบ้านได้ ทุกบัญชีมีสิทธิ์เท่ากัน" />

      <div className={s.layout}>
        <section aria-labelledby="admins-title">
          <div className={s.sectionHead}>
            <h2 id="admins-title">ทีมแอดมิน</h2>
            <span>{admins.length} บัญชี</span>
          </div>
          <div className={s.grid}>
            {sorted.map((a) => (
              <AdminCard key={a.id} admin={a} isMe={a.id === me.id} />
            ))}
            <CreateAdminDialog />
          </div>
        </section>

        <MyAccount admin={me} />
      </div>
    </>
  );
}
