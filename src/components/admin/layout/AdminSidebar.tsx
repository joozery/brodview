"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip } from "@radix-ui/themes";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { isActive, navGroups, type NavItem } from "./nav";
import s from "./Layout.module.css";

type AdminSidebarProps = {
  newBookings: number;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onNavigate: () => void;
};

export function AdminSidebar({ newBookings, collapsed, onToggleCollapsed, onNavigate }: AdminSidebarProps) {
  const pathname = usePathname();

  const link = (item: NavItem) => {
    const active = isActive(item, pathname);
    const count = item.badge && newBookings > 0 ? newBookings : 0;
    const el = (
      <Link key={item.href} href={item.href} className={s.navLink} aria-current={active ? "page" : undefined} onClick={onNavigate}>
        <item.icon size={18} />
        <span className={s.label}>{item.label}</span>
        {count > 0 && (
          <span className={s.count} aria-label={`${count} รายการใหม่`}>
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Link>
    );
    // labels are hidden when collapsed, so name each icon on hover
    return collapsed ? (
      <Tooltip key={item.href} content={item.label} side="right">
        {el}
      </Tooltip>
    ) : (
      el
    );
  };

  return (
    <aside className={s.sidebar} id="admin-sidebar">
      <Link href="/admin" className={s.brand} onClick={onNavigate} aria-label="BroadView Properties ระบบหลังบ้าน">
        {/* the site logo, drawn as a mask so it takes the brand gold; collapsed it shows only the palm */}
        <span className={s.logo} aria-hidden />
        <span className={s.brandCaption}>ระบบหลังบ้าน</span>
      </Link>

      <nav className={s.nav} aria-label="เมนูหลังบ้าน">
        {navGroups.map((group) => (
          <div key={group.label} className={s.group}>
            <p className={s.groupLabel}>{group.label}</p>
            {group.items.map(link)}
          </div>
        ))}
      </nav>

      <div className={s.sidebarFoot}>
        <button type="button" className={s.collapseBtn} onClick={onToggleCollapsed} aria-expanded={!collapsed} aria-controls="admin-sidebar">
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          <span className={s.label}>ย่อเมนู</span>
        </button>
      </div>
    </aside>
  );
}
