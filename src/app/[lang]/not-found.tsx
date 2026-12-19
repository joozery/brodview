import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import styles from "./not-found.module.css";
import { asset } from "@/lib/assets";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.meta.notFoundTitle };
}

export default async function NotFound() {
  const { lang, t } = await getDictionary();

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <div className={styles.logo}>
          <Logo height={72} href={localePath(lang, "/")} label={t.nav.homeLabel} />
        </div>
        <div className={styles.message}>
          <p className={styles.status}>404</p>
          <h1>{t.notFound.title}</h1>
          <p className={styles.description}>{t.notFound.body}</p>
          <div className={styles.actions}>
            <Link href={localePath(lang, "/")} className={styles.primary}>
              <ArrowLeft size={17} aria-hidden="true" /> {t.notFound.home}
            </Link>
            <Link href={localePath(lang, "/villas")} className={styles.secondary}>
              {t.notFound.villas} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
      <div className={styles.photo}>
        <Image src={asset("/images/about-v2.webp")} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" />
      </div>
    </main>
  );
}
