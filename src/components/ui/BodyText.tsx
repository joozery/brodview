import s from "./ui.module.css";

type BodyTextProps = {
  children: React.ReactNode;
  size?: "md" | "sm";
};

/** Muted paragraph text used under section titles. */
export function BodyText({ children, size = "md" }: BodyTextProps) {
  return <p className={size === "sm" ? `${s.body} ${s.bodySm}` : s.body}>{children}</p>;
}
