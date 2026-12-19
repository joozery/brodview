"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { amenityIcons, type AmenityKey } from "@/data/villas";
import { locales } from "@/i18n/config";
import { defaultVillaRecords } from "@/lib/content/defaults";
import { TAGS } from "@/lib/content/queries";
import type { VillaCopy, VillaRecord } from "@/lib/content/types";
import { getDb } from "@/lib/db/mongo";
import { requireAdmin } from "../auth";
import { deleteUnusedUploads } from "../images";
import { done, failed, type ActionState } from "../types";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function villasCollection() {
  const col = (await getDb()).collection<VillaRecord>("villas");
  // First edit ever: copy the built-in villas in, so saving one doesn't hide the others.
  if ((await col.estimatedDocumentCount()) === 0) {
    await col.createIndex({ slug: 1 }, { unique: true });
    await col.insertMany(defaultVillaRecords.map((v) => ({ ...v })));
  }
  return col;
}

function afterChange() {
  updateTag(TAGS.villas);
  revalidatePath("/admin/villas", "layout");
}

const int = (v: FormDataEntryValue | null, min: number, max: number) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

/** Paragraphs are separated by a blank line in the form. */
const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);

function parseImages(raw: FormDataEntryValue | null): string[] | null {
  try {
    const list = JSON.parse(String(raw ?? "[]"));
    if (!Array.isArray(list)) return null;
    return list.filter((p): p is string => typeof p === "string" && /^(\/images\/|https:\/\/)/.test(p)).slice(0, 60);
  } catch {
    return null;
  }
}

export async function saveVilla(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const originalSlug = String(formData.get("originalSlug") ?? "");
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const unit = String(formData.get("unit") ?? "").trim().slice(0, 120);
  const bedrooms = int(formData.get("bedrooms"), 0, 50);
  const bathrooms = int(formData.get("bathrooms"), 0, 50);
  const maxGuests = int(formData.get("maxGuests"), 1, 100);
  const sizeRaw = String(formData.get("size") ?? "").trim();
  const size = sizeRaw ? int(sizeRaw, 1, 100000) : undefined;
  const images = parseImages(formData.get("images"));
  const amenities = formData
    .getAll("amenities")
    .map(String)
    .filter((a): a is AmenityKey => a in amenityIcons);

  if (!SLUG_RE.test(slug)) return failed("Slug ใช้ได้เฉพาะ a-z, 0-9 และขีด (-) เช่น baan-talay-2a");
  if (!name) return failed("กรุณากรอกชื่อ Villa");
  if (bedrooms === null || bathrooms === null || maxGuests === null) return failed("จำนวนห้องนอน ห้องน้ำ และผู้เข้าพัก ต้องเป็นตัวเลข");
  if (size === null) return failed("ขนาดพื้นที่ต้องเป็นตัวเลข");
  if (!images) return failed("รายการรูปไม่ถูกต้อง");

  const copy: Partial<Record<(typeof locales)[number], VillaCopy>> = {};
  for (const l of locales) {
    const tagline = String(formData.get(`tagline_${l}`) ?? "").trim().slice(0, 300);
    const description = paragraphs(String(formData.get(`description_${l}`) ?? "")).slice(0, 20);
    if (tagline || description.length) copy[l] = { tagline, description };
  }
  if (!copy.en) return failed("กรุณากรอก Tagline หรือคำอธิบายภาษาอังกฤษอย่างน้อย 1 ช่อง (ใช้แทนภาษาที่ยังไม่ได้กรอก)");

  const [image = "", ...gallery] = images;
  const fields = {
    slug,
    name,
    unit,
    image,
    gallery,
    bedrooms,
    bathrooms,
    maxGuests,
    amenities,
    copy,
    published: formData.get("published") === "on",
    updatedAt: new Date(),
  };

  const col = await villasCollection();
  if (slug !== originalSlug && (await col.findOne({ slug }))) return failed(`มี Villa ที่ใช้ slug "${slug}" อยู่แล้ว`);

  let removed: string[] = [];
  if (originalSlug) {
    const previous = await col.findOne({ slug: originalSlug }, { projection: { image: 1, gallery: 1 } });
    if (previous) removed = [previous.image, ...(previous.gallery ?? [])].filter((p) => p && !images.includes(p));
    const res = await col.updateOne(
      { slug: originalSlug },
      size ? { $set: { ...fields, size } } : { $set: fields, $unset: { size: "" } },
    );
    if (!res.matchedCount) return failed("ไม่พบ Villa นี้ อาจถูกลบไปแล้ว");
  } else {
    const last = await col.find().sort({ order: -1 }).limit(1).next();
    await col.insertOne({ ...fields, ...(size ? { size } : {}), order: (last?.order ?? -1) + 1, createdAt: new Date() } as VillaRecord);
  }

  afterChange();
  // photos taken out of the villa are deleted from R2 once the response is sent
  if (removed.length) after(() => deleteUnusedUploads(removed));
  if (slug !== originalSlug) redirect(`/admin/villas/${slug}?saved=1`);
  return done("บันทึกแล้ว หน้าเว็บอัปเดตเรียบร้อย");
}

export async function deleteVilla(slug: string) {
  await requireAdmin();
  const col = await villasCollection();
  const villa = await col.findOneAndDelete({ slug });
  afterChange();
  if (villa) after(() => deleteUnusedUploads([villa.image, ...(villa.gallery ?? [])]));
  redirect("/admin/villas");
}

/** Swaps a villa with its neighbour in the display order. */
export async function moveVilla(slug: string, direction: -1 | 1) {
  await requireAdmin();
  const col = await villasCollection();
  const list = await col.find({}, { projection: { slug: 1 } }).sort({ order: 1, name: 1 }).toArray();
  const i = list.findIndex((v) => v.slug === slug);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  await col.bulkWrite(list.map((v, order) => ({ updateOne: { filter: { slug: v.slug }, update: { $set: { order } } } })));
  afterChange();
}
