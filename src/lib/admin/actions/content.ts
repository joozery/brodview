"use server";

import { revalidatePath, updateTag } from "next/cache";
import { hasLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { TAGS, type EditableSection } from "@/lib/content/queries";
import { getDb } from "@/lib/db/mongo";
import { requireAdmin } from "../auth";
import { EDITABLE_SECTIONS, fieldName } from "../sections";
import { done, failed, type ActionState } from "../types";

/** Rebuilds a section from the form, following the shape of the built-in text. */
function readSection(base: unknown, path: string[], formData: FormData): unknown {
  if (typeof base === "string") {
    const value = formData.get(fieldName(path));
    return typeof value === "string" ? value.trim().slice(0, 5000) : base;
  }
  if (Array.isArray(base)) {
    const value = formData.get(fieldName(path));
    if (typeof value !== "string") return base;
    return value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 50);
  }
  if (base && typeof base === "object") {
    return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, readSection(v, [...path, k], formData)]));
  }
  return base;
}

function target(formData: FormData) {
  const lang = String(formData.get("lang") ?? "");
  const section = String(formData.get("section") ?? "") as EditableSection;
  if (!hasLocale(lang) || !EDITABLE_SECTIONS.some((s) => s.key === section)) return null;
  return { lang, section };
}

function afterChange() {
  updateTag(TAGS.dictionary);
  revalidatePath("/admin/content");
}

export async function saveSection(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const t = target(formData);
  if (!t) return failed("ส่วนที่แก้ไขไม่ถูกต้อง");
  const value = readSection(dictionaries[t.lang][t.section], [t.section], formData);
  await (await getDb())
    .collection<{ _id: string }>("content")
    .updateOne({ _id: `dictionary:${t.lang}` }, { $set: { [t.section]: value } }, { upsert: true });
  afterChange();
  return done("บันทึกแล้ว หน้าเว็บอัปเดตเรียบร้อย");
}

/** Drops the saved edits so the section shows the built-in text again. */
export async function resetSection(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const t = target(formData);
  if (!t) return failed("ส่วนที่แก้ไขไม่ถูกต้อง");
  await (await getDb())
    .collection<{ _id: string }>("content")
    .updateOne({ _id: `dictionary:${t.lang}` }, { $unset: { [t.section]: "" } });
  afterChange();
  return done("คืนค่าข้อความเริ่มต้นแล้ว");
}
