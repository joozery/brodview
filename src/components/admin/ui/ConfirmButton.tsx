"use client";

import { useState, useTransition } from "react";
import { AlertDialog, Button, Flex } from "@radix-ui/themes";
import type { ActionState } from "@/lib/admin/types";

type ConfirmButtonProps = {
  /** Runs after the user confirms. May return a message to show (e.g. why it failed). */
  onConfirm: () => Promise<ActionState | void>;
  title: string;
  description: string;
  confirmLabel?: string;
  children: React.ReactNode;
} & Omit<React.ComponentProps<typeof Button>, "onClick">;

/** Button that asks before running a destructive action. */
export function ConfirmButton({ onConfirm, title, description, confirmLabel = "ลบ", children, ...buttonProps }: ConfirmButtonProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const run = () =>
    startTransition(async () => {
      const result = await onConfirm();
      if (result && result.ok === false) setError(result.message);
      else setOpen(false);
    });

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        setError(undefined);
      }}
    >
      <AlertDialog.Trigger>
        <Button type="button" color="red" variant="soft" {...buttonProps}>
          {children}
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content maxWidth="420px">
        <AlertDialog.Title>{title}</AlertDialog.Title>
        <AlertDialog.Description size="2">{description}</AlertDialog.Description>
        {error && (
          <AlertDialog.Description size="2" color="red" mt="2">
            {error}
          </AlertDialog.Description>
        )}
        <Flex gap="3" mt="4" justify="end">
          <AlertDialog.Cancel>
            <Button type="button" variant="soft" color="gray">
              ยกเลิก
            </Button>
          </AlertDialog.Cancel>
          <Button type="button" color="red" onClick={run} loading={pending}>
            {confirmLabel}
          </Button>
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
