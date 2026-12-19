import { Heading } from "@radix-ui/themes";
import s from "../admin.module.css";

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <header className={s.pageHeader}>
      <div>
        <Heading as="h1" size="6" weight="medium">
          {title}
        </Heading>
        {description && <p>{description}</p>}
      </div>
      {children}
    </header>
  );
}
