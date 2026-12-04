"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog, VisuallyHidden } from "radix-ui";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import s from "./Villa.module.css";

export function VillaGallery({ images, name }: { images: string[]; name: string }) {
  const { t } = useI18n();
  const g = t.gallery;
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const total = images.length;

  const show = (i: number) => {
    setIndex(i);
    setOpen(true);
  };
  const step = (dir: 1 | -1) => setIndex((i) => (i + dir + total) % total);

  const preview = images.slice(0, 5);

  return (
    <>
      <div className={s.gallery}>
        {preview.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            className={i === 0 ? `${s.galleryItem} ${s.galleryMain}` : s.galleryItem}
            onClick={() => show(i)}
            aria-label={fmt(g.open, { n: i + 1, total })}
          >
            <Image src={src} alt="" fill sizes={i === 0 ? "(max-width: 1023px) 100vw, 480px" : "(max-width: 1023px) 50vw, 240px"} />
            {i === preview.length - 1 && (
              <span className={s.galleryMore}>
                <Expand size={16} /> {fmt(g.viewAll, { n: total })}
              </span>
            )}
          </button>
        ))}
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className={s.lightboxOverlay} />
          <Dialog.Content
            className={s.lightbox}
            aria-describedby={undefined}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") step(1);
              if (e.key === "ArrowLeft") step(-1);
            }}
          >
            <VisuallyHidden.Root asChild>
              <Dialog.Title>{fmt(g.title, { name })}</Dialog.Title>
            </VisuallyHidden.Root>

            <div className={s.lightboxTop}>
              <span>
                {index + 1} / {total}
              </span>
              <Dialog.Close className={s.lightboxBtn} aria-label={g.close}>
                <X size={20} />
              </Dialog.Close>
            </div>

            <div className={s.lightboxStage}>
              <Image key={index} src={images[index]} alt={fmt(g.photoAlt, { name, n: index + 1 })} fill sizes="100vw" className={s.lightboxImage} />
            </div>

            <button type="button" className={`${s.lightboxBtn} ${s.lightboxPrev}`} onClick={() => step(-1)} aria-label={g.prev}>
              <ChevronLeft size={22} />
            </button>
            <button type="button" className={`${s.lightboxBtn} ${s.lightboxNext}`} onClick={() => step(1)} aria-label={g.next}>
              <ChevronRight size={22} />
            </button>

            <div className={s.lightboxThumbs}>
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  className={i === index ? `${s.thumb} ${s.thumbActive}` : s.thumb}
                  onClick={() => setIndex(i)}
                  aria-label={fmt(g.photo, { n: i + 1 })}
                  aria-current={i === index}
                >
                  <Image src={src} alt="" fill sizes="80px" />
                </button>
              ))}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
