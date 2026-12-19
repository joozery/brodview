"use client";

import Link from "next/link";
import { Avatar, DropdownMenu } from "@radix-ui/themes";
import { ChevronDown, ExternalLink, KeyRound, LogOut } from "lucide-react";
import { logout } from "@/lib/admin/actions/auth";
import type { AdminUser } from "@/lib/admin/auth";
import { avatarColor, initials } from "../ui/avatar";
import s from "./Layout.module.css";

export function UserMenu({ admin }: { admin: AdminUser }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <button type="button" className={s.userBtn} aria-label="เมนูผู้ใช้">
          <Avatar size="2" radius="full" color={avatarColor(admin.username)} variant="solid" fallback={initials(admin.name)} />
          <span className={s.userText}>
            <strong>{admin.name}</strong>
            <span>@{admin.username}</span>
          </span>
          <ChevronDown size={14} className={s.hideSmall} />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="end" sideOffset={6} style={{ minWidth: 210 }}>
        <DropdownMenu.Label>
          {admin.name} · @{admin.username}
        </DropdownMenu.Label>
        <DropdownMenu.Item asChild>
          <Link href="/admin/admins#password">
            <KeyRound size={15} /> เปลี่ยนรหัสผ่าน
          </Link>
        </DropdownMenu.Item>
        <DropdownMenu.Item asChild>
          <a href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={15} /> เปิดหน้าเว็บ
          </a>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item color="red" onSelect={() => logout()}>
          <LogOut size={15} /> ออกจากระบบ
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}
