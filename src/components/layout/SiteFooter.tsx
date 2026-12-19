import Link from "next/link";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import { navLinks } from "@/data/site";
import { PageContainer } from "@/components/ui";
import { localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { getContact, getSettings } from "@/lib/content/queries";
import { Logo } from "./Logo";
import { SocialIcon } from "./SocialIcon";
import s from "./SiteFooter.module.css";

export async function SiteFooter() {
  const [{ lang, t }, contact, { socials }] = await Promise.all([getDictionary(), getContact(), getSettings()]);
  return (
    <footer className={s.footer}>
      <PageContainer>
        <div className={s.footerGrid}>
          <div className={s.footerCol}>
            <Logo height={84} href={localePath(lang, "/")} label={t.nav.homeLabel} />
          </div>

          <div className={s.footerCol}>
            <p className={s.footerTitle}>{t.footer.quickLinks}</p>
            <ul className={s.footerLinks}>
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={localePath(lang, l.href)}>{t.nav[l.key]}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={s.footerCol}>
            <p className={s.footerTitle}>{t.footer.contactUs}</p>
            <ul className={s.footerContact}>
              <li>
                <Phone size={13} /> <a href={contact.phoneHref}>{contact.phone}</a>
              </li>
              <li>
                <Mail size={13} /> <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <MapPin size={13} /> {t.contact.addressFull}
              </li>
              <li className={s.salesOffice}>
                <Building2 size={13} />
                <span>
                  <strong>{t.contact.salesOffice}:</strong> {t.contact.salesOfficeAddress}
                </span>
              </li>
            </ul>
          </div>

          <div className={s.footerCol}>
            <p className={s.footerTitle}>{t.footer.followUs}</p>
            <div className={s.socials}>
              {socials.map((so) => (
                <a key={so.platform} href={so.href} target="_blank" rel="noreferrer" className={s.social} aria-label={so.label}>
                  <SocialIcon platform={so.platform} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </PageContainer>
      <div className={s.copyright}>© 2026 BroadView Properties. {t.footer.rights} · {t.footer.managedBy}</div>
    </footer>
  );
}
