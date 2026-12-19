"use server";

import { randomBytes } from "node:crypto";
import { requireAdmin } from "../auth";
import { deleteUnusedUploads, isUpload } from "../images";
import { putObject } from "../r2";

const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
const MAX_BYTES = 4 * 1024 * 1024;

export type UploadResult = { ok: true; path: string } | { ok: false; message: string };

/** Stores one image in R2 under images/uploads/<folder>/ and returns its "/images/..." path. */
export async function uploadImage(formData: FormData): Promise<UploadResult> {
  await requireAdmin();
  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "misc").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60) || "misc";
  if (!(file instanceof File)) return { ok: false, message: "ไม่พบไฟล์" };
  const ext = TYPES[file.type];
  if (!ext) return { ok: false, message: "รองรับเฉพาะไฟล์ WebP, JPG และ PNG" };
  if (file.size > MAX_BYTES) return { ok: false, message: "ไฟล์ใหญ่เกิน 4 MB" };

  const key = `images/uploads/${folder}/${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.${ext}`;
  try {
    await putObject(key, new Uint8Array(await file.arrayBuffer()), file.type);
    return { ok: true, path: `/${key}` };
  } catch (error) {
    console.error("[admin] Image upload failed", error);
    return { ok: false, message: "อัปโหลดไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }
}

/**
 * Deletes a photo uploaded in the open form and removed again before saving. Saved photos are
 * cleaned up by saveVilla instead; either way a file still used by a villa is kept.
 */
export async function discardUpload(path: string) {
  await requireAdmin();
  if (isUpload(path)) await deleteUnusedUploads([path]);
}
