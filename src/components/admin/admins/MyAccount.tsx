import { Avatar } from "@radix-ui/themes";
import { KeyRound, UserRound } from "lucide-react";
import type { AdminUser } from "@/lib/admin/auth";
import { avatarColor, initials } from "../ui/avatar";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { ProfileForm } from "./ProfileForm";
import s from "./Admins.module.css";

/** The signed-in admin's own profile and password. */
export function MyAccount({ admin }: { admin: AdminUser }) {
  return (
    <aside className={s.account} id="password">
      <div className={s.accountHero}>
        <Avatar size="6" radius="full" variant="solid" color={avatarColor(admin.username)} fallback={initials(admin.name)} />
        <strong>{admin.name}</strong>
        <span className={s.handle}>@{admin.username}</span>
      </div>

      <section className={s.accountSection}>
        <h3>
          <UserRound size={16} /> ข้อมูลของฉัน
        </h3>
        <ProfileForm name={admin.name} />
      </section>

      <section className={s.accountSection}>
        <h3>
          <KeyRound size={16} /> เปลี่ยนรหัสผ่าน
        </h3>
        <ChangePasswordForm />
      </section>
    </aside>
  );
}
