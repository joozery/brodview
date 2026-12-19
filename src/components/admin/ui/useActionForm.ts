"use client";

import { startTransition, useActionState } from "react";
import type { ActionState } from "@/lib/admin/types";

/**
 * Runs a form's Server Action without React's automatic form reset, so what the admin typed
 * stays in the fields when the action reports a validation error.
 */
export function useActionForm(action: (prev: ActionState, formData: FormData) => Promise<ActionState>, initial: ActionState) {
  const [state, dispatch, pending] = useActionState(action, initial);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(e.currentTarget, submitter);
    startTransition(() => dispatch(formData));
  };

  return { state, pending, onSubmit, dispatch };
}
