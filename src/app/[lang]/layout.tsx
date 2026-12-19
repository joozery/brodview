import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono, Noto_Sans_SC, Noto_Sans_Thai } from "next/font/google";
import { Theme } from "@radix-ui/themes";
import { htmlLang, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { I18nProvider } from "@/i18n/I18nProvider";
import { getContact, getVillas } from "@/lib/content/queries";
import "@radix-ui/themes/styles.css";
import "../globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["thai", "latin"],
});

// Chinese glyphs come in unicode-range chunks; the browser fetches only the ones a page uses.
const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  preload: false,
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const [{ lang, t }, contact] = await Promise.all([getDictionary(), getContact()]);
  return {
    metadataBase: new URL(contact.website),
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])),
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const [{ lang, t }, villas, contact] = await Promise.all([getDictionary(), getVillas(), getContact()]);

  return (
    <html
      lang={htmlLang[lang]}
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansThai.variable} ${notoSansSC.variable} ${cormorant.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Theme accentColor="gold" grayColor="sand" radius="large" scaling="100%">
          <I18nProvider lang={lang} t={t} villas={villas} contact={contact}>
            {children}
          </I18nProvider>
        </Theme>
      </body>
    </html>
  );
}
