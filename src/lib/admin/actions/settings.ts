"use server";

import { revalidatePath, updateTag } from "next/cache";
import type { SocialPlatform } from "@/data/site";
import { TAGS } from "@/lib/content/queries";
import type { SiteSettings, SocialLink } from "@/lib/content/types";
import { getDb } from "@/lib/db/mongo";
import { requireAdmin } from "../auth";
import { done, failed, type ActionState } from "../types";

const LABELS: Record<SocialPlatform, string> = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok" };
const PLATFORMS = Object.keys(LABELS) as SocialPlatform[];
const isUrl = (v: string) => /^https?:\/\/\S+$/.test(v);

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const get = (k: string) => String(formData.get(k) ?? "").trim().slice(0, 500);

  const contact: SiteSettings["contact"] = {
    phone: get("phone"),
    email: get("email"),
    website: get("website"),
    mapUrl: get("mapUrl"),
  };
  if (!/^[+\d][\d\s()-]{5,}$/.test(contact.phone)) return failed("เบอร์โทรไม่ถูกต้อง");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact.email)) return failed("อีเมลไม่ถูกต้อง");
  if (!isUrl(contact.website)) return failed("เว็บไซต์ต้องขึ้นต้นด้วย https://");
  if (!isUrl(contact.mapUrl)) return failed("ลิงก์แผนที่ต้องขึ้นต้นด้วย https://");

  const socials: SocialLink[] = [];
  for (const platform of PLATFORMS) {
    const href = get(`social_${platform}`);
    if (!href) continue;
    if (!isUrl(href)) return failed(`ลิงก์ ${platform} ต้องขึ้นต้นด้วย https://`);
    socials.push({ platform, label: LABELS[platform], href });
  }

  await (await getDb())
    .collection<{ _id: string }>("content")
    .updateOne({ _id: "settings" }, { $set: { contact, socials, updatedAt: new Date() } }, { upsert: true });
  updateTag(TAGS.settings);
  revalidatePath("/admin/settings");
  return done("บันทึกแล้ว หน้าเว็บอัปเดตเรียบร้อย");
}
