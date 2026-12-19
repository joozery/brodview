import type { Metadata } from "next";
import { Geist, Noto_Sans_Thai } from "next/font/google";
import { Theme } from "@radix-ui/themes";
import "@radix-ui/themes/styles.css";
import "./admin.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const notoSansThai = Noto_Sans_Thai({ variable: "--font-noto-sans-thai", subsets: ["thai", "latin"] });

export const metadata: Metadata = {
  title: { default: "หลังบ้าน | BroadView", template: "%s | หลังบ้าน BroadView" },
  robots: { index: false, follow: false },
};

/** Separate root layout: the admin panel shares nothing with the public site's [lang] layout. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${geistSans.variable} ${notoSansThai.variable}`} suppressHydrationWarning>
      <body>
        <Theme accentColor="gold" grayColor="sand" radius="medium" scaling="100%">
          {children}
        </Theme>
      </body>
    </html>
  );
}
