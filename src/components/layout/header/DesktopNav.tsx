"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { NavigationMenu } from "radix-ui";
import { ArrowRight, ChevronDown } from "lucide-react";
import { navLinks, thb, villas } from "@/data/site";
import { fmt, localePath } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import s from "./Header.module.css";

function VillasMegaMenu() {
  const { lang, t } = useI18n();
  return (
    <NavigationMenu.Content className={s.mega}>
      <div className={s.megaGrid}>
        {villas.map((v) => (
          <NavigationMenu.Link key={v.slug} asChild>
            <Link href={localePath(lang, `/villas/${v.slug}`)} className={s.megaCard}>
              <span className={s.megaImage}>
                <Image src={v.image} alt="" fill sizes="170px" />
              </span>
              <span className={s.megaName}>{v.name}</span>
              <span className={s.megaMeta}>
                {fmt(t.mega.bedrooms, { n: v.bedrooms })} · {t.mega.from} <strong>฿{thb.format(v.price)}</strong>
              </span>
            </Link>
          </NavigationMenu.Link>
        ))}
      </div>
      <div className={s.megaFooter}>
        <span>{t.mega.tagline}</span>
        <NavigationMenu.Link asChild>
          <Link href={localePath(lang, "/villas")} className={s.megaAll}>
            {t.mega.viewAll} <ArrowRight size={14} />
          </Link>
        </NavigationMenu.Link>
      </div>
    </NavigationMenu.Content>
  );
}

export function DesktopNav({ activeHref }: { activeHref: string }) {
  const { lang, t } = useI18n();
  const [hovered, setHovered] = useState<string | null>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const hoverPillRef = useRef<HTMLLIElement>(null);
  const activeLineRef = useRef<HTMLLIElement>(null);

  // hover pill follows the pointer, and rests on the active section otherwise
  const hoverTarget = hovered ?? activeHref;

  const placeIndicators = useCallback(() => {
    const pillItem = itemRefs.current[hoverTarget];
    const pill = hoverPillRef.current;
    if (pillItem && pill) {
      pill.style.width = `${pillItem.offsetWidth}px`;
      pill.style.transform = `translateX(${pillItem.offsetLeft}px)`;
      pill.style.opacity = "1";
    }

    // gold underline slides under the label of the active section
    const activeItem = itemRefs.current[activeHref];
    const line = activeLineRef.current;
    if (activeItem && line) {
      const label = activeItem.querySelector<HTMLElement>("[data-label]");
      const left = activeItem.offsetLeft + (label?.offsetLeft ?? 0);
      line.style.width = `${label?.offsetWidth ?? activeItem.offsetWidth}px`;
      line.style.transform = `translateX(${left}px)`;
      line.style.opacity = "1";
    }
  }, [hoverTarget, activeHref]);

  // re-measure on language switch too: the labels change width
  useEffect(() => {
    placeIndicators();
    window.addEventListener("resize", placeIndicators);
    document.fonts?.ready.then(placeIndicators);
    return () => window.removeEventListener("resize", placeIndicators);
  }, [placeIndicators, lang]);

  return (
    <NavigationMenu.Root className={s.navRoot} delayDuration={60} onMouseLeave={() => setHovered(null)} aria-label={t.nav.mainLabel}>
      <NavigationMenu.List className={s.navList}>
        <li ref={hoverPillRef} className={s.indicator} aria-hidden />
        <li ref={activeLineRef} className={s.activeLine} aria-hidden />
        {navLinks.map((link) => {
          const isActive = activeHref === link.href;
          const itemProps = {
            ref: (el: HTMLLIElement | null) => {
              itemRefs.current[link.href] = el;
            },
            className: s.navItem,
            onMouseEnter: () => setHovered(link.href),
            onFocus: () => setHovered(link.href),
            onBlur: () => setHovered(null),
          };

          if (link.href === "/#villas") {
            return (
              <NavigationMenu.Item key={link.href} {...itemProps}>
                <NavigationMenu.Trigger className={isActive ? `${s.navLink} ${s.navLinkActive}` : s.navLink}>
                  <span data-label>{t.nav[link.key]}</span> <ChevronDown size={14} className={s.chevron} aria-hidden />
                </NavigationMenu.Trigger>
                <VillasMegaMenu />
              </NavigationMenu.Item>
            );
          }

          return (
            <NavigationMenu.Item key={link.href} {...itemProps}>
              <NavigationMenu.Link asChild active={isActive}>
                <Link href={localePath(lang, link.href)} className={isActive ? `${s.navLink} ${s.navLinkActive}` : s.navLink}>
                  <span data-label>{t.nav[link.key]}</span>
                </Link>
              </NavigationMenu.Link>
            </NavigationMenu.Item>
          );
        })}
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}
