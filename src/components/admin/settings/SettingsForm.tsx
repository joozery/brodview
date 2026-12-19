"use client";

import { TextField } from "@radix-ui/themes";
import { saveSettings } from "@/lib/admin/actions/settings";
import { initialActionState } from "@/lib/admin/types";
import type { SiteSettings } from "@/lib/content/types";
import { FormMessage, SubmitButton } from "../ui/FormStatus";
import { Field, Panel } from "../ui/Panel";
import { useActionForm } from "../ui/useActionForm";
import s from "../admin.module.css";

const PLATFORMS = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
] as const;

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const { state, pending, onSubmit } = useActionForm(saveSettings, initialActionState);
  const { contact } = settings;
  const social = (platform: string) => settings.socials.find((x) => x.platform === platform)?.href ?? "";

  return (
    <form onSubmit={onSubmit}>
      <Panel title="ข้อมูลติดต่อ">
        <div className={s.grid2}>
          <Field label="เบอร์โทร" htmlFor="phone" hint="แสดงในเมนู, footer และหน้า Villa">
            <TextField.Root id="phone" name="phone" required defaultValue={contact.phone} />
          </Field>
          <Field label="อีเมล" htmlFor="email" hint="อีเมลที่แสดงบนเว็บ (อีเมลที่รับการจองตั้งใน env BOOKING_TO_EMAIL)">
            <TextField.Root id="email" name="email" type="email" required defaultValue={contact.email} />
          </Field>
          <Field label="เว็บไซต์หลัก" htmlFor="website" hint="ใช้สร้างลิงก์ SEO เช่น https://www.broadview-properties.com">
            <TextField.Root id="website" name="website" type="url" required defaultValue={contact.website} />
          </Field>
          <Field label="ลิงก์ Google Maps" htmlFor="mapUrl">
            <TextField.Root id="mapUrl" name="mapUrl" type="url" required defaultValue={contact.mapUrl} />
          </Field>
        </div>
      </Panel>

      <Panel title="โซเชียลมีเดีย">
        <div className={s.grid2}>
          {PLATFORMS.map((p) => (
            <Field key={p.key} label={p.label} htmlFor={`social_${p.key}`} hint="เว้นว่างเพื่อซ่อนไอคอนนี้">
              <TextField.Root id={`social_${p.key}`} name={`social_${p.key}`} type="url" placeholder="https://" defaultValue={social(p.key)} />
            </Field>
          ))}
        </div>
      </Panel>

      <div className={s.actions}>
        <SubmitButton size="3" pending={pending}>
          บันทึก
        </SubmitButton>
        <div style={{ flex: 1, minWidth: 200 }}>
          <FormMessage state={state} />
        </div>
      </div>
    </form>
  );
}
