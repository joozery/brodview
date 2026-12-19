"use client";

import { useTransition } from "react";
import { Flex, IconButton } from "@radix-ui/themes";
import { ArrowDown, ArrowUp } from "lucide-react";
import { moveVilla } from "@/lib/admin/actions/villas";

export function VillaOrderButtons({ slug, first, last }: { slug: string; first: boolean; last: boolean }) {
  const [pending, startTransition] = useTransition();
  const move = (dir: -1 | 1) => startTransition(() => moveVilla(slug, dir));

  return (
    <Flex gap="1">
      <IconButton size="1" variant="ghost" color="gray" disabled={first || pending} onClick={() => move(-1)} aria-label="เลื่อนขึ้น">
        <ArrowUp size={14} />
      </IconButton>
      <IconButton size="1" variant="ghost" color="gray" disabled={last || pending} onClick={() => move(1)} aria-label="เลื่อนลง">
        <ArrowDown size={14} />
      </IconButton>
    </Flex>
  );
}
