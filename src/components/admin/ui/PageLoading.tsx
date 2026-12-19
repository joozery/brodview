import { Flex, Spinner } from "@radix-ui/themes";

/**
 * Fallback for admin pages (used by each page folder's loading.tsx). Pages read the session and the
 * database on every request; during a client navigation only the destination segment re-renders, so
 * every page folder needs its own boundary for the navigation to stay instant.
 */
export function PageLoading() {
  return (
    <Flex align="center" justify="center" py="9">
      <Spinner size="3" />
    </Flex>
  );
}
