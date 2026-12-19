"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { AdminUser } from "@/lib/admin/auth";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";
import s from "./Layout.module.css";

const COLLAPSED_KEY = "bv-admin-sidebar-collapsed";

/* Desktop collapse choice, remembered per browser. Storage can be blocked, so every access is guarded. */
const listeners = new Set<() => void>();
const collapsedStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  get() {
    try {
      return localStorage.getItem(COLLAPSED_KEY) === "1";
    } catch {
      return false;
    }
  },
  set(value: boolean) {
    try {
      localStorage.setItem(COLLAPSED_KEY, value ? "1" : "0");
    } catch {}
    listeners.forEach((fn) => fn());
  },
};

type AdminShellProps = { admin: AdminUser; newBookings: number; children: React.ReactNode };

/** Sidebar + header frame. Holds the mobile drawer and desktop collapse state. */
export function AdminShell({ admin, newBookings, children }: AdminShellProps) {
  const [open, setOpen] = useState(false);
  const collapsed = useSyncExternalStore(collapsedStore.subscribe, collapsedStore.get, () => false);
  const toggleCollapsed = () => collapsedStore.set(!collapsed);

  // close the drawer with Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={s.shell} data-collapsed={collapsed} data-open={open}>
      <AdminSidebar newBookings={newBookings} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} onNavigate={() => setOpen(false)} />
      <div className={s.backdrop} onClick={() => setOpen(false)} aria-hidden />
      <div className={s.content}>
        <AdminHeader admin={admin} newBookings={newBookings} onOpenMenu={() => setOpen(true)} />
        <main className={s.main}>{children}</main>
      </div>
    </div>
  );
}
