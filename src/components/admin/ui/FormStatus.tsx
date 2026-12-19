"use client";

import { useFormStatus } from "react-dom";
import { Button, Callout } from "@radix-ui/themes";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ActionState } from "@/lib/admin/types";

/** Success / error message from a form action. */
export function FormMessage({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return (
    <Callout.Root key={state.at} color={state.ok ? "green" : "red"} size="1" role={state.ok ? "status" : "alert"}>
      <Callout.Icon>{state.ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}</Callout.Icon>
      <Callout.Text>{state.message}</Callout.Text>
    </Callout.Root>
  );
}

/** Submit button that shows progress while its form is sending. Pass `pending` for forms using useActionForm. */
export function SubmitButton({
  children,
  pendingText = "กำลังบันทึก…",
  pending: pendingProp,
  ...props
}: React.ComponentProps<typeof Button> & { pendingText?: string; pending?: boolean }) {
  const status = useFormStatus();
  const pending = pendingProp ?? status.pending;
  return (
    <Button type="submit" loading={pending} disabled={pending || props.disabled} {...props}>
      {pending ? pendingText : children}
    </Button>
  );
}
