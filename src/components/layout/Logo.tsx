import Link from "next/link";
import s from "./Logo.module.css";

// viewBox of /public/logo/broadview-logo.svg: 318.75 × 212.75
const LOGO_RATIO = 318.75 / 212.75;

type LogoProps = {
  /** Rendered height in px; width follows the logo's 3:2 ratio. */
  height?: number;
  /** Home link for the current locale, e.g. "/th" */
  href: string;
  /** Accessible name of the link */
  label: string;
};

/**
 * BroadView logo from /public/logo/broadview-logo.svg.
 * Drawn as a CSS mask filled with `currentColor`, so it can be gold on cream
 * and light on top of photos by changing `color` on a parent.
 */
export function Logo({ height = 64, href, label }: LogoProps) {
  return (
    <Link href={href} className={s.logo} aria-label={label}>
      <span className={s.mark} style={{ height, width: Math.round(height * LOGO_RATIO) }} aria-hidden />
    </Link>
  );
}
