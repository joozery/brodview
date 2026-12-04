import s from "./ui.module.css";

type EyebrowProps = {
  children: React.ReactNode;
  /** Short gold line after the text */
  line?: boolean;
  /** White text, for use on top of photos */
  light?: boolean;
};

/** Small uppercase, letter-spaced label shown above section titles. */
export function Eyebrow({ children, line = false, light = false }: EyebrowProps) {
  const className = [s.eyebrow, line && s.eyebrowLine, light && s.eyebrowLight].filter(Boolean).join(" ");
  return <span className={className}>{children}</span>;
}
