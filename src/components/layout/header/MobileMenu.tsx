"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Dialog, VisuallyHidden } from "radix-ui";
import { ArrowUpRight, CalendarDays, Mail, Phone, X } from "lucide-react";
import { contact, navLinks } from "@/data/site";
import { localePath } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import { Logo } from "../Logo";
import { LanguageToggle } from "./LanguageToggle";
import s from "./Header.module.css";

export function MobileMenu({ activeHref }: { activeHref: string }) {
  const { lang, t } = useI18n();
  const [open, setOpen] = useState(false);
  // where to scroll once the drawer has closed (the scroll lock blocks it while open)
  const pendingHref = useRef<string | null>(null);
  const router = useRouter();

  const onNavigate = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    pendingHref.current = e.currentTarget.getAttribute("href");
    setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button type="button" className={s.burger} data-open={open} aria-label={t.nav.openMenu}>
          <span />
          <span />
          <span />
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className={s.overlay} />
        <Dialog.Content
          className={s.drawer}
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            const href = pendingHref.current;
            if (!href) return;
            e.preventDefault();
            pendingHref.current = null;
            const url = new URL(href, window.location.href);
            const target = url.hash ? document.querySelector(url.hash) : null;
            if (url.pathname === window.location.pathname && target) {
              target.scrollIntoView({ behavior: "smooth" });
              history.replaceState(null, "", url.hash);
            } else {
              router.push(href);
            }
          }}
        >
          <VisuallyHidden.Root asChild>
            <Dialog.Title>{t.nav.menu}</Dialog.Title>
          </VisuallyHidden.Root>

          <div className={s.drawerHead}>
            <Logo height={56} href={localePath(lang, "/")} label={t.nav.homeLabel} />
            <Dialog.Close className={s.drawerClose} aria-label={t.nav.closeMenu}>
              <X size={20} />
            </Dialog.Close>
          </div>

          <nav aria-label={t.nav.mobileLabel}>
            <ol className={s.drawerLinks}>
              {navLinks.map((link, i) => (
                <li key={link.href} style={{ "--i": i } as React.CSSProperties}>
                  <a
                    href={localePath(lang, link.href)}
                    onClick={onNavigate}
                    className={s.drawerLink}
                    aria-current={activeHref === link.href ? "true" : undefined}
                  >
                    <span className={s.drawerNum}>{String(i + 1).padStart(2, "0")}</span>
                    {t.nav[link.key]}
                    <ArrowUpRight size={20} className={s.drawerArrow} aria-hidden />
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className={s.drawerFoot}>
            <a href={contact.phoneHref} className={s.drawerContact}>
              <Phone size={15} /> {contact.phone}
            </a>
            <a href={`mailto:${contact.email}`} className={s.drawerContact}>
              <Mail size={15} /> {contact.email}
            </a>
            <div className={s.drawerActions}>
              <LanguageToggle />
              <Link href={localePath(lang, "/#contact")} onClick={onNavigate} className={s.bookBtn}>
                <CalendarDays size={16} /> {t.nav.bookShort}
              </Link>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
