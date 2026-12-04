"use client";

import { useRef } from "react";
import { CalendarDays } from "lucide-react";
import { navLinks } from "@/data/site";
import { PageContainer } from "@/components/ui";
import { localePath } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import { Logo } from "../Logo";
import { DesktopNav } from "./DesktopNav";
import { LanguageToggle } from "./LanguageToggle";
import { MobileMenu } from "./MobileMenu";
import { useHeaderScroll } from "./useHeaderScroll";
import { useScrollSpy } from "./useScrollSpy";
import s from "./Header.module.css";

const sectionIds = navLinks.map((l) => l.href.split("#")[1]);

type SiteHeaderProps = {
  /** Force the highlighted menu item (e.g. "/#villas" on a villa page). Defaults to scroll spy. */
  activeHref?: string;
  /** Where "Inquire / Book Now" jumps to on this page */
  bookHref?: string;
};

export function SiteHeader({ activeHref: forcedActive, bookHref = "#contact" }: SiteHeaderProps) {
  const { lang, t } = useI18n();
  const progressRef = useRef<HTMLDivElement>(null);
  const { scrolled, hidden } = useHeaderScroll(progressRef);
  const spied = useScrollSpy(sectionIds);
  const activeHref = forcedActive ?? `/#${spied}`;

  return (
    <>
      <div ref={progressRef} className={s.progress} aria-hidden />
      <header className={s.header} data-scrolled={scrolled} data-hidden={hidden}>
        <PageContainer>
          <div className={s.bar}>
            <div className={s.logoWrap}>
              <Logo height={78} href={localePath(lang, "/")} label={t.nav.homeLabel} />
            </div>

            <DesktopNav activeHref={activeHref} />

            <div className={s.actions}>
              <LanguageToggle className={s.hideOnSmall} />
              <a href={bookHref} className={`${s.bookBtn} ${s.hideOnSmall}`}>
                <CalendarDays size={16} className={s.bookIcon} /> {t.nav.bookNow}
              </a>
              <MobileMenu activeHref={activeHref} />
            </div>
          </div>
        </PageContainer>
      </header>
    </>
  );
}
