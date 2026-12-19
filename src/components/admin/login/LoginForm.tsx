"use client";

import { TextField } from "@radix-ui/themes";
import { Lock, User } from "lucide-react";
import { login } from "@/lib/admin/actions/auth";
import { initialActionState } from "@/lib/admin/types";
import { Field } from "../ui/Panel";
import { FormMessage, SubmitButton } from "../ui/FormStatus";
import { useActionForm } from "../ui/useActionForm";
import s from "../admin.module.css";

export function LoginForm() {
  const { state, pending, onSubmit } = useActionForm(login, initialActionState);

  return (
    <form onSubmit={onSubmit} className={s.stack}>
      <Field label="ชื่อผู้ใช้" htmlFor="username">
        <TextField.Root id="username" name="username" autoComplete="username" autoCapitalize="none" required size="3">
          <TextField.Slot>
            <User size={16} />
          </TextField.Slot>
        </TextField.Root>
      </Field>
      <Field label="รหัสผ่าน" htmlFor="password">
        <TextField.Root id="password" name="password" type="password" autoComplete="current-password" required size="3">
          <TextField.Slot>
            <Lock size={16} />
          </TextField.Slot>
        </TextField.Root>
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="3" pending={pending} pendingText="กำลังเข้าสู่ระบบ…">
        เข้าสู่ระบบ
      </SubmitButton>
    </form>
  );
}
