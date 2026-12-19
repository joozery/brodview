import { CalendarCheck, Home, LayoutDashboard, Settings, Type, Users, type LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Only active on this exact path (the dashboard), not its children. */
  exact?: boolean;
  /** Shows the count of new bookings. */
  badge?: boolean;
};

export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "ทั่วไป",
    items: [
      { href: "/admin", label: "ภาพรวม", icon: LayoutDashboard, exact: true },
      { href: "/admin/bookings", label: "การจอง", icon: CalendarCheck, badge: true },
    ],
  },
  {
    label: "เนื้อหา",
    items: [
      { href: "/admin/villas", label: "Villa", icon: Home },
      { href: "/admin/content", label: "เนื้อหาเว็บ", icon: Type },
      { href: "/admin/settings", label: "ข้อมูลติดต่อ", icon: Settings },
    ],
  },
  {
    label: "ระบบ",
    items: [{ href: "/admin/admins", label: "จัดการแอดมิน", icon: Users }],
  },
];

export const isActive = (item: NavItem, pathname: string) =>
  item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

/** Breadcrumb trail for the header, e.g. ["Villa", "แก้ไข"]. */
export function breadcrumb(pathname: string): { label: string; href?: string }[] {
  const item = navGroups.flatMap((g) => g.items).find((i) => !i.exact && isActive(i, pathname));
  if (!item) return [{ label: "ภาพรวม" }];
  if (pathname === item.href) return [{ label: item.label }];
  const sub = pathname.endsWith("/new") ? "เพิ่มใหม่" : "แก้ไข";
  return [{ label: item.label, href: item.href }, { label: sub }];
}
