"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconButton, Tooltip } from "@radix-ui/themes";
import { Bell, ChevronRight, ExternalLink, Menu } from "lucide-react";
import type { AdminUser } from "@/lib/admin/auth";
import { breadcrumb } from "./nav";
import { UserMenu } from "./UserMenu";
import s from "./Layout.module.css";

type AdminHeaderProps = { admin: AdminUser; newBookings: number; onOpenMenu: () => void };

export function AdminHeader({ admin, newBookings, onOpenMenu }: AdminHeaderProps) {
  const crumbs = breadcrumb(usePathname());

  return (
    <header className={s.header}>
      <IconButton className={s.menuBtn} variant="ghost" color="gray" size="3" onClick={onOpenMenu} aria-label="เปิดเมนู" aria-controls="admin-sidebar">
        <Menu size={20} />
      </IconButton>

      <nav aria-label="ตำแหน่งปัจจุบัน" style={{ minWidth: 0 }}>
        <ol className={s.crumbs}>
          <li className={s.hideSmall}>
            <Link href="/admin">หลังบ้าน</Link>
            <ChevronRight size={14} />
          </li>
          {crumbs.map((c, i) => (
            <li key={c.label}>
              {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              {i < crumbs.length - 1 && <ChevronRight size={14} />}
            </li>
          ))}
        </ol>
      </nav>

      <div className={s.headerActions}>
        <Tooltip content="เปิดหน้าเว็บ">
          <a href="/" target="_blank" rel="noreferrer" className={`${s.iconLink} ${s.hideSmall}`} aria-label="เปิดหน้าเว็บ">
            <ExternalLink size={18} />
          </a>
        </Tooltip>
        <Tooltip content={newBookings ? `การจองใหม่ ${newBookings} รายการ` : "ไม่มีการจองใหม่"}>
          <Link href="/admin/bookings?status=new" className={s.iconLink} aria-label={`การจองใหม่ ${newBookings} รายการ`}>
            <Bell size={18} />
            {newBookings > 0 && <span className={s.dot}>{newBookings > 9 ? "9+" : newBookings}</span>}
          </Link>
        </Tooltip>
        <span className={s.divider} aria-hidden />
        <UserMenu admin={admin} />
      </div>
    </header>
  );
}
