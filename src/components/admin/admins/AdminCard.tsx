import { Avatar, Badge, Text } from "@radix-ui/themes";
import { CalendarPlus, LogIn, Trash2 } from "lucide-react";
import { deleteAdmin } from "@/lib/admin/actions/admins";
import type { AdminRow } from "@/lib/admin/types";
import { avatarColor, initials } from "../ui/avatar";
import { ConfirmButton } from "../ui/ConfirmButton";
import { ResetPasswordDialog } from "./ResetPasswordDialog";
import s from "./Admins.module.css";

const dateTime = new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bangkok" });
const date = new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" });

export function AdminCard({ admin, isMe }: { admin: AdminRow; isMe: boolean }) {
  return (
    <article className={isMe ? `${s.card} ${s.cardMe}` : s.card}>
      <div className={s.cardBody}>
        <Avatar size="4" radius="full" variant="soft" color={avatarColor(admin.username)} fallback={initials(admin.name)} />
        <div className={s.who}>
          <strong>
            {admin.name}
            {isMe && (
              <Badge color="amber" variant="soft" highContrast radius="full" size="1">
                คุณ
              </Badge>
            )}
          </strong>
          <span>@{admin.username}</span>
        </div>
      </div>

      <dl className={s.meta}>
        <div>
          <dt>
            <LogIn size={13} /> เข้าระบบล่าสุด
          </dt>
          <dd>{admin.lastLoginAt ? dateTime.format(new Date(admin.lastLoginAt)) : <Text color="gray">ยังไม่เคยเข้า</Text>}</dd>
        </div>
        <div>
          <dt>
            <CalendarPlus size={13} /> สร้างเมื่อ
          </dt>
          <dd>{date.format(new Date(admin.createdAt))}</dd>
        </div>
      </dl>

      <div className={s.cardFoot}>
        {isMe ? (
          <p>จัดการบัญชีของคุณที่แผงด้านขวา</p>
        ) : (
          <>
            <ResetPasswordDialog id={admin.id} username={admin.username} />
            <ConfirmButton
              size="1"
              variant="soft"
              title={`ลบแอดมิน "${admin.username}"?`}
              description="บัญชีนี้จะเข้าระบบหลังบ้านไม่ได้อีกทันที และกู้คืนไม่ได้"
              onConfirm={deleteAdmin.bind(null, admin.id)}
            >
              <Trash2 size={14} /> ลบ
            </ConfirmButton>
          </>
        )}
      </div>
    </article>
  );
}
