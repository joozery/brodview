import type { VillaRecord } from "@/lib/content/types";
import { getDb } from "@/lib/db/mongo";
import { deleteObjects } from "./r2";

/**
 * Only files uploaded through the admin panel are ever deleted. The original unit photos
 * (images/units/...) also back the built-in fallback content, so they stay in the bucket.
 */
export const UPLOAD_PREFIX = "/images/uploads/";
export const isUpload = (path: string) => path.startsWith(UPLOAD_PREFIX) && !path.includes("..");

/** Deletes uploaded images from R2 unless a villa still uses them. */
export async function deleteUnusedUploads(paths: string[]) {
  const candidates = [...new Set(paths.filter(isUpload))];
  if (!candidates.length) return;
  const stillUsed = await (await getDb())
    .collection<VillaRecord>("villas")
    .find({ $or: [{ image: { $in: candidates } }, { gallery: { $in: candidates } }] }, { projection: { image: 1, gallery: 1 } })
    .toArray();
  const used = new Set(stillUsed.flatMap((v) => [v.image, ...v.gallery]));
  const keys = candidates.filter((p) => !used.has(p)).map((p) => p.slice(1)); // "/images/..." → "images/..."
  if (keys.length) await deleteObjects(keys);
}
