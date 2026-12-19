"use client";

import { useRef, useState } from "react";
import { Callout, Spinner, Text } from "@radix-ui/themes";
import { ArrowLeft, ArrowRight, ImagePlus, Star, X } from "lucide-react";
import { discardUpload, uploadImage } from "@/lib/admin/actions/upload";
import { asset } from "@/lib/assets";
import { compressImage } from "./compressImage";
import s from "../admin.module.css";

type ImageManagerProps = {
  /** Form field that receives the ordered paths as JSON. */
  name: string;
  defaultValue: string[];
  /** R2 sub-folder for new uploads, e.g. the villa slug. */
  folder: string;
};

/** Upload, reorder and remove photos. The first photo is the cover. */
export function ImageManager({ name, defaultValue, folder }: ImageManagerProps) {
  const [images, setImages] = useState(defaultValue);
  // photos uploaded while this form is open; nothing else uses them yet
  const [fresh, setFresh] = useState<string[]>([]);

  const remove = (path: string) => {
    setImages((list) => list.filter((p) => p !== path));
    // a saved photo is deleted from R2 when the form is saved; a fresh one can go right away
    if (fresh.includes(path)) {
      setFresh((list) => list.filter((p) => p !== path));
      discardUpload(path).catch(() => {});
    }
  };
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);

  const move = (from: number, to: number) =>
    setImages((list) => {
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(undefined);
    setUploading((n) => n + files.length);
    // one at a time keeps each request small and the order predictable
    for (const original of Array.from(files)) {
      const file = await compressImage(original);
      const fd = new FormData();
      fd.set("file", file);
      fd.set("folder", folder || "new");
      const result = await uploadImage(fd).catch(() => ({ ok: false as const, message: "อัปโหลดไม่สำเร็จ" }));
      if (result.ok) {
        setImages((list) => [...list, result.path]);
        setFresh((list) => [...list, result.path]);
      }
      else setError(`${original.name}: ${result.message}`);
      setUploading((n) => n - 1);
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className={s.stack}>
      <input type="hidden" name={name} value={JSON.stringify(images)} />
      <div className={s.imageGrid}>
        {images.map((path, i) => (
          <div key={path} className={s.imageItem}>
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
            <img src={asset(path)} alt={`รูปที่ ${i + 1}`} loading="lazy" />
            {i === 0 && <span className={s.imageCover}>รูปปก</span>}
            <div className={s.imageTools}>
              {i > 0 && (
                <button type="button" onClick={() => move(i, 0)} title="ตั้งเป็นรูปปก" aria-label="ตั้งเป็นรูปปก">
                  <Star size={13} />
                </button>
              )}
              <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="เลื่อนไปทางซ้าย">
                <ArrowLeft size={13} />
              </button>
              <button type="button" onClick={() => move(i, i + 1)} disabled={i === images.length - 1} aria-label="เลื่อนไปทางขวา">
                <ArrowRight size={13} />
              </button>
              <button type="button" onClick={() => remove(path)} aria-label="ลบรูป">
                <X size={13} />
              </button>
            </div>
          </div>
        ))}

        <label className={s.uploadTile}>
          {uploading > 0 ? (
            <span>
              <Spinner /> กำลังอัปโหลด {uploading} รูป…
            </span>
          ) : (
            <span>
              <ImagePlus size={22} />
              <br />
              เพิ่มรูป
            </span>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            disabled={uploading > 0}
            onChange={(e) => onFiles(e.currentTarget.files)}
          />
        </label>
      </div>
      <Text size="1" color="gray">
        รูปแรกคือรูปปกที่แสดงในการ์ดและหน้า Villa รูปจะถูกย่อและแปลงเป็น WebP ให้อัตโนมัติ รูปที่เอาออกจะถูกลบจาก R2 เมื่อกดบันทึก อย่าลืมกดบันทึกหลังจัดรูป
      </Text>
      {error && (
        <Callout.Root color="red" size="1">
          <Callout.Text>{error}</Callout.Text>
        </Callout.Root>
      )}
    </div>
  );
}
