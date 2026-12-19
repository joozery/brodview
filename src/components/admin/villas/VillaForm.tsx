"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Checkbox, Flex, Switch, Tabs, Text, TextArea, TextField } from "@radix-ui/themes";
import { ExternalLink, Trash2 } from "lucide-react";
import { locales, type Locale } from "@/i18n/config";
import { deleteVilla, saveVilla } from "@/lib/admin/actions/villas";
import { initialActionState } from "@/lib/admin/types";
import type { VillaRecord } from "@/lib/content/types";
import { ConfirmButton } from "../ui/ConfirmButton";
import { FormMessage, SubmitButton } from "../ui/FormStatus";
import { useActionForm } from "../ui/useActionForm";
import { Field, Panel } from "../ui/Panel";
import { ImageManager } from "./ImageManager";
import s from "../admin.module.css";

const langLabel: Record<Locale, string> = { en: "English", th: "ไทย", zh: "中文" };

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

type VillaFormProps = {
  villa?: VillaRecord;
  /** Amenity keys with their labels, in display order. */
  amenities: { key: string; label: string }[];
  /** Shown after a redirect from creating or renaming. */
  justSaved?: boolean;
};

export function VillaForm({ villa, amenities, justSaved }: VillaFormProps) {
  const { state, pending, onSubmit } = useActionForm(
    saveVilla,
    justSaved ? { ok: true, message: "บันทึกแล้ว หน้าเว็บอัปเดตเรียบร้อย", at: 0 } : initialActionState,
  );
  const [slug, setSlug] = useState(villa?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(villa));
  const images = villa ? [villa.image, ...villa.gallery].filter(Boolean) : [];

  return (
    <form onSubmit={onSubmit}>
      <input type="hidden" name="originalSlug" value={villa?.slug ?? ""} />

      <Panel title="ข้อมูลหลัก">
        <div className={s.stack}>
          <div className={s.grid2}>
            <Field label="ชื่อ Villa *" htmlFor="v-name">
              <TextField.Root
                id="v-name"
                name="name"
                required
                defaultValue={villa?.name}
                placeholder="เช่น Baan Talay 2A"
                onChange={(e) => !slugTouched && setSlug(slugify(e.currentTarget.value))}
              />
            </Field>
            <Field label="อาคาร / ยูนิต" htmlFor="v-unit" hint="แสดงใต้ชื่อ เช่น Baan Talay · 2A">
              <TextField.Root id="v-unit" name="unit" defaultValue={villa?.unit} />
            </Field>
          </div>
          <Field label="Slug (ลิงก์) *" htmlFor="v-slug" hint={`ลิงก์หน้าเว็บ: /villas/${slug || "…"}${villa ? " · ถ้าเปลี่ยน ลิงก์เดิมที่แชร์ไว้จะใช้ไม่ได้" : ""}`}>
            <TextField.Root
              id="v-slug"
              name="slug"
              required
              value={slug}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.currentTarget.value.toLowerCase());
              }}
            />
          </Field>
          <div className={s.grid4}>
            <Field label="ห้องนอน" htmlFor="v-bed">
              <TextField.Root id="v-bed" name="bedrooms" type="number" min={0} required defaultValue={villa?.bedrooms ?? 2} />
            </Field>
            <Field label="ห้องน้ำ" htmlFor="v-bath">
              <TextField.Root id="v-bath" name="bathrooms" type="number" min={0} required defaultValue={villa?.bathrooms ?? 2} />
            </Field>
            <Field label="ผู้เข้าพักสูงสุด" htmlFor="v-guests">
              <TextField.Root id="v-guests" name="maxGuests" type="number" min={1} required defaultValue={villa?.maxGuests ?? 4} />
            </Field>
            <Field label="พื้นที่ (ตร.ม.)" htmlFor="v-size" hint="เว้นว่างได้">
              <TextField.Root id="v-size" name="size" type="number" min={1} defaultValue={villa?.size} />
            </Field>
          </div>
          <Text as="label" size="2">
            <Flex gap="2" align="center">
              <Switch name="published" defaultChecked={villa?.published ?? true} />
              แสดงบนหน้าเว็บ
            </Flex>
          </Text>
        </div>
      </Panel>

      <Panel title="รูปภาพ">
        <ImageManager name="images" defaultValue={images} folder={slug} />
      </Panel>

      <Panel title="คำอธิบาย (แยกตามภาษา)">
        <Tabs.Root defaultValue="en">
          <Tabs.List>
            {locales.map((l) => (
              <Tabs.Trigger key={l} value={l}>
                {langLabel[l]}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {locales.map((l) => (
            // forceMount keeps every language in the form, so all are saved together
            <Tabs.Content key={l} value={l} forceMount className={s.stack} style={{ paddingTop: 16 }}>
              <Field label="Tagline" htmlFor={`v-tag-${l}`} hint="ประโยคสั้นๆ ใต้ชื่อ Villa">
                <TextField.Root id={`v-tag-${l}`} name={`tagline_${l}`} defaultValue={villa?.copy[l]?.tagline} />
              </Field>
              <Field
                label="คำอธิบาย"
                htmlFor={`v-desc-${l}`}
                hint={l === "en" ? "เว้นบรรทัดว่างเพื่อขึ้นย่อหน้าใหม่" : "เว้นบรรทัดว่างเพื่อขึ้นย่อหน้าใหม่ · ถ้าเว้นว่างทั้งแท็บ จะใช้ภาษาอังกฤษแทน"}
              >
                <TextArea id={`v-desc-${l}`} name={`description_${l}`} rows={8} defaultValue={villa?.copy[l]?.description.join("\n\n")} />
              </Field>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </Panel>

      <Panel title="สิ่งอำนวยความสะดวก">
        <div className={s.grid2}>
          {amenities.map((a) => (
            <Text as="label" size="2" key={a.key}>
              <Flex gap="2" align="center">
                <Checkbox name="amenities" value={a.key} defaultChecked={villa?.amenities.includes(a.key as never)} />
                {a.label}
              </Flex>
            </Text>
          ))}
        </div>
      </Panel>

      <div className={s.actions}>
        <SubmitButton size="3" pending={pending}>{villa ? "บันทึก" : "สร้าง Villa"}</SubmitButton>
        {villa && (
          <Button asChild size="3" variant="soft" color="gray">
            <Link href={`/en/villas/${villa.slug}`} target="_blank">
              <ExternalLink size={15} /> ดูหน้าเว็บ
            </Link>
          </Button>
        )}
        <div style={{ flex: 1, minWidth: 200 }}>
          <FormMessage state={state} />
        </div>
        {villa && (
          <ConfirmButton
            size="3"
            variant="ghost"
            title={`ลบ ${villa.name}?`}
            description="Villa นี้จะหายจากหน้าเว็บทันทีและกู้คืนไม่ได้ (ถ้าแค่อยากซ่อนชั่วคราว ให้ปิด “แสดงบนหน้าเว็บ” แทน)"
            onConfirm={() => deleteVilla(villa.slug)}
          >
            <Trash2 size={15} /> ลบ Villa
          </ConfirmButton>
        )}
      </div>
    </form>
  );
}
