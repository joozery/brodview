import { Suspense } from "react";
import { Flex, Spinner } from "@radix-ui/themes";
import { AdminShell } from "@/components/admin/layout/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { bookingCounts } from "@/lib/admin/data";
import s from "@/components/admin/layout/Layout.module.css";

/** Placeholder while the session is checked; pages have their own loading.tsx. */
function Loading() {
  return (
    <Flex align="center" justify="center" py="9">
      <Spinner size="3" />
    </Flex>
  );
}

/** Reads the session, so it streams in; signed-out visitors are redirected to the login page. */
async function Shell({ children }: { children: React.ReactNode }) {
  const [admin, counts] = await Promise.all([requireAdmin(), bookingCounts()]);
  return (
    <AdminShell admin={admin} newBookings={counts.new}>
      {children}
    </AdminShell>
  );
}

/** Empty frame shown for the instant before the session is checked. */
function ShellSkeleton() {
  return (
    <div className={s.shell}>
      <aside className={s.sidebar} />
      <div className={s.content}>
        <header className={s.header} />
        <Loading />
      </div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
