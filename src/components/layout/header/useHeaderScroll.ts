import { useEffect, useState, type RefObject } from "react";

/**
 * Tracks header state from the window scroll position:
 * - scrolled: page moved past the very top (header turns into a floating pill)
 * - hidden: user is scrolling down past the hero (header slides away)
 * Also writes the page scroll progress (0–1) to `--progress` on progressRef.
 */
export function useHeaderScroll(progressRef: RefObject<HTMLElement | null>) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 24);

      const delta = y - lastY;
      if (Math.abs(delta) > 6) {
        setHidden(delta > 0 && y > window.innerHeight * 0.7);
        lastY = y;
      }

      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressRef.current?.style.setProperty("--progress", String(max > 0 ? y / max : 0));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [progressRef]);

  return { scrolled, hidden };
}
