import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Scroll-snap carousel helper for a horizontal track of equal-width cards.
 * Adds prev/next, dot navigation and mouse drag (touch scrolling is native).
 */
export function useCarousel(count: number) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(1);
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

  const step = () => {
    const el = trackRef.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return 0;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    return card.offsetWidth + gap;
  };

  const measure = useCallback(() => {
    const el = trackRef.current;
    const s = step();
    if (!el || !s) return;
    setIndex(Math.round(el.scrollLeft / s));
    setPerView(Math.max(1, Math.round((el.clientWidth + 1) / s)));
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const pages = Math.max(1, count - perView + 1);

  const goTo = useCallback(
    (i: number) => {
      const el = trackRef.current;
      if (!el) return;
      const target = Math.min(Math.max(i, 0), Math.max(0, count - 1));
      el.scrollTo({ left: target * step(), behavior: "smooth" });
    },
    [count],
  );

  /* ---- mouse drag ---- */

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    drag.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft, moved: false };

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - drag.current.startX;
      if (!drag.current.moved && Math.abs(dx) > 6) {
        drag.current.moved = true;
        el.dataset.dragging = "true";
      }
      if (drag.current.moved) el.scrollLeft = drag.current.startScroll - dx;
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      drag.current.active = false;
      if (!drag.current.moved) return;
      delete el.dataset.dragging;
      // snap to the nearest card in the drag direction
      const s = step();
      const moved = el.scrollLeft - drag.current.startScroll;
      const raw = el.scrollLeft / s;
      goTo(Math.abs(moved) > s * 0.15 ? (moved > 0 ? Math.ceil(raw) : Math.floor(raw)) : Math.round(raw));
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // a drag shouldn't also count as a click on the card link underneath
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  return {
    trackRef,
    index: Math.min(index, pages - 1),
    pages,
    canPrev: index > 0,
    canNext: index < pages - 1,
    prev: () => goTo(index - 1),
    next: () => goTo(index + 1),
    goTo,
    trackProps: { ref: trackRef, onScroll: measure, onPointerDown, onClickCapture },
  };
}
