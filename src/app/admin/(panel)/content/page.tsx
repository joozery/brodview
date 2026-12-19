import type { Metadata } from "next";
import Link from "next/link";
import { sectionFields } from "@/components/admin/content/fields";
import { SectionEditor } from "@/components/admin/content/SectionEditor";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { hasLocale, locales, type Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { getSectionOverride } from "@/lib/admin/data";
import { EDITABLE_SECTIONS } from "@/lib/admin/sections";
import s from "@/components/admin/admin.module.css";

export const metadata: Metadata = { title: "เนื้อหาเว็บ" };

const langLabel: Record<Locale, string> = { en: "English", th: "ไทย", zh: "中文" };

type Props = { searchParams: Promise<{ section?: string; lang?: string }> };

export default async function ContentPage({ searchParams }: Props) {
  const params = await searchParams;
  const section = EDITABLE_SECTIONS.find((x) => x.key === params.section) ?? EDITABLE_SECTIONS[0];
  const lang: Locale = params.lang && hasLocale(params.lang) ? params.lang : "th";
  const override = await getSectionOverride(lang, section.key);
  const fields = sectionFields(section.key, dictionaries[lang][section.key], override);
  const href = (sec: string, l: string) => `/admin/content?section=${sec}&lang=${l}`;

  return (
    <>
      <PageHeader title="เนื้อหาเว็บ" description="แก้ไขข้อความทุกส่วนของหน้าเว็บ แยกตามภาษา กดบันทึกแล้วหน้าเว็บจะอัปเดตทันที" />

      <div className={s.contentLayout}>
        <nav className={s.sectionNav} aria-label="ส่วนของหน้าเว็บ">
          {EDITABLE_SECTIONS.map((x, i) => {
            const groupHead = x.group !== EDITABLE_SECTIONS[i - 1]?.group ? x.group : null;
            return (
              <div key={x.key} style={{ display: "contents" }}>
                {groupHead && <div className={s.sectionGroup}>{groupHead}</div>}
                <Link href={href(x.key, lang)} className={s.sectionLink} aria-current={x.key === section.key ? "page" : undefined}>
                  {x.label}
                </Link>
              </div>
            );
          })}
        </nav>

        <div>
          <nav className={s.tabs} aria-label="ภาษา">
            {locales.map((l) => (
              <Link key={l} href={href(section.key, l)} className={s.tab} aria-current={l === lang ? "page" : undefined}>
                {langLabel[l]}
              </Link>
            ))}
          </nav>
          {/* key: switching section or language must reset the form's default values */}
          <SectionEditor
            key={`${section.key}:${lang}`}
            lang={lang}
            section={section.key}
            title={`${section.label} · ${langLabel[lang]}`}
            fields={fields}
            edited={override !== undefined}
          />
        </div>
      </div>
    </>
  );
}
