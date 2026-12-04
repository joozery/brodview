import s from "./ui.module.css";

type SectionTitleProps = {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
  style?: React.CSSProperties;
};

/** Serif section heading. */
export function SectionTitle({ children, as: Tag = "h2", className, style }: SectionTitleProps) {
  return (
    <Tag className={className ? `${s.title} ${className}` : s.title} style={style}>
      {children}
    </Tag>
  );
}

/** Italic highlight inside a heading: gold by default, or ink for the plain part. */
export function Accent({ children, tone = "gold" }: { children: React.ReactNode; tone?: "gold" | "ink" }) {
  return <em className={tone === "gold" ? s.accent : `${s.accent} ${s.accentInk}`}>{children}</em>;
}
