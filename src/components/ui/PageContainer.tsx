import { Container } from "@radix-ui/themes";

/** Page-width container with consistent side padding for every section. */
export function PageContainer({ children }: { children: React.ReactNode }) {
  return (
    <Container size="4" px={{ initial: "5", md: "6" }}>
      {children}
    </Container>
  );
}
