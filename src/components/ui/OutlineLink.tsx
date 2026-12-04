import s from "./ui.module.css";

type OutlineLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: React.ReactNode;
};

/** Pill-shaped gold outline link, e.g. "Learn More →". */
export function OutlineLink({ children, className, ...props }: OutlineLinkProps) {
  return (
    <a {...props} className={className ? `${s.outlineBtn} ${className}` : s.outlineBtn}>
      {children}
    </a>
  );
}
