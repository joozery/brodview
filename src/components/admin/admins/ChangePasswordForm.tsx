"use client";

import { useEffect, useRef } from "react";
import { TextField } from "@radix-ui/themes";
import { changeOwnPassword } from "@/lib/admin/actions/admins";
import { initialActionState } from "@/lib/admin/types";
import { FormMessage, SubmitButton } from "../ui/FormStatus";
import { Field } from "../ui/Panel";
import { useActionForm } from "../ui/useActionForm";
import s from "../admin.module.css";

export function ChangePasswordForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const { state, pending, onSubmit } = useActionForm(changeOwnPassword, initialActionState);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} onSubmit={onSubmit} className={s.stack}>
      <Field label="รหัสผ่านปัจจุบัน" htmlFor="pw-current">
        <TextField.Root id="pw-current" name="current" type="password" required autoComplete="current-password" />
      </Field>
      <Field label="รหัสผ่านใหม่" htmlFor="pw-next" hint="อย่างน้อย 8 ตัวอักษร">
        <TextField.Root id="pw-next" name="next" type="password" minLength={8} required autoComplete="new-password" />
      </Field>
      <Field label="ยืนยันรหัสผ่านใหม่" htmlFor="pw-confirm">
        <TextField.Root id="pw-confirm" name="confirm" type="password" minLength={8} required autoComplete="new-password" />
      </Field>
      <FormMessage state={state} />
      <div>
        <SubmitButton pending={pending}>เปลี่ยนรหัสผ่าน</SubmitButton>
      </div>
    </form>
  );
}
