"use client";

import { Flex, TextField } from "@radix-ui/themes";
import { updateOwnName } from "@/lib/admin/actions/admins";
import { initialActionState } from "@/lib/admin/types";
import { FormMessage, SubmitButton } from "../ui/FormStatus";
import { Field } from "../ui/Panel";
import { useActionForm } from "../ui/useActionForm";

export function ProfileForm({ name }: { name: string }) {
  const { state, pending, onSubmit } = useActionForm(updateOwnName, initialActionState);

  return (
    <form onSubmit={onSubmit}>
      <Flex direction="column" gap="3">
        <Field label="ชื่อที่แสดง" htmlFor="me-name" hint="แสดงบนเมนูด้านบนและในรายชื่อแอดมิน">
          <TextField.Root id="me-name" name="name" required defaultValue={name} />
        </Field>
        <FormMessage state={state} />
        <div>
          <SubmitButton pending={pending} variant="soft">
            บันทึกชื่อ
          </SubmitButton>
        </div>
      </Flex>
    </form>
  );
}
