"use client";

import { useState } from "react";
import { Button, Dialog, Flex, TextField } from "@radix-ui/themes";
import { KeyRound } from "lucide-react";
import { resetAdminPassword } from "@/lib/admin/actions/admins";
import { initialActionState } from "@/lib/admin/types";
import { FormMessage, SubmitButton } from "../ui/FormStatus";
import { Field } from "../ui/Panel";
import { useActionForm } from "../ui/useActionForm";

/** Lets an admin set a new password for someone who forgot theirs. */
export function ResetPasswordDialog({ id, username }: { id: string; username: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger>
        <Button type="button" size="1" variant="soft" color="gray">
          <KeyRound size={14} /> ตั้งรหัสใหม่
        </Button>
      </Dialog.Trigger>
      <Dialog.Content maxWidth="400px">
        <Dialog.Title>ตั้งรหัสผ่านใหม่ให้ {username}</Dialog.Title>
        {/* remount on open so the field and message start empty */}
        {open && <ResetForm id={id} onCancel={() => setOpen(false)} />}
      </Dialog.Content>
    </Dialog.Root>
  );
}

function ResetForm({ id, onCancel }: { id: string; onCancel: () => void }) {
  const { state, pending, onSubmit } = useActionForm(resetAdminPassword, initialActionState);
  return (
    <form onSubmit={onSubmit}>
      <input type="hidden" name="id" value={id} />
      <Flex direction="column" gap="3">
        <Field label="รหัสผ่านใหม่" htmlFor={`reset-${id}`} hint="อย่างน้อย 8 ตัวอักษร แจ้งรหัสนี้ให้เจ้าของบัญชี">
          <TextField.Root id={`reset-${id}`} name="password" type="text" minLength={8} required autoComplete="off" />
        </Field>
        <FormMessage state={state} />
        <Flex gap="3" justify="end">
          <Button type="button" variant="soft" color="gray" onClick={onCancel}>
            {state.ok ? "ปิด" : "ยกเลิก"}
          </Button>
          <SubmitButton pending={pending}>บันทึก</SubmitButton>
        </Flex>
      </Flex>
    </form>
  );
}
