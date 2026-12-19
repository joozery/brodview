"use client";

import { useState } from "react";
import { Button, Dialog, Flex, TextField } from "@radix-ui/themes";
import { UserPlus } from "lucide-react";
import { createAdmin } from "@/lib/admin/actions/admins";
import { initialActionState } from "@/lib/admin/types";
import { FormMessage, SubmitButton } from "../ui/FormStatus";
import { Field } from "../ui/Panel";
import { useActionForm } from "../ui/useActionForm";
import s from "./Admins.module.css";

/** "Add admin" tile that opens a form in a dialog. */
export function CreateAdminDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger>
        <button type="button" className={s.addCard}>
          <span className={s.addIcon}>
            <UserPlus size={20} />
          </span>
          เพิ่มแอดมิน
        </button>
      </Dialog.Trigger>
      <Dialog.Content maxWidth="440px">
        <Dialog.Title>เพิ่มแอดมิน</Dialog.Title>
        <Dialog.Description size="2" color="gray" mb="4">
          ทุกบัญชีมีสิทธิ์เท่ากัน แจ้งชื่อผู้ใช้และรหัสผ่านให้เจ้าของบัญชีหลังสร้างเสร็จ
        </Dialog.Description>
        {/* mounted only while open, so the form starts empty every time */}
        {open && <CreateForm onDone={() => setOpen(false)} />}
      </Dialog.Content>
    </Dialog.Root>
  );
}

function CreateForm({ onDone }: { onDone: () => void }) {
  const { state, pending, onSubmit } = useActionForm(createAdmin, initialActionState);

  if (state.ok) {
    return (
      <Flex direction="column" gap="4">
        <FormMessage state={state} />
        <Flex justify="end">
          <Button type="button" onClick={onDone}>
            เสร็จสิ้น
          </Button>
        </Flex>
      </Flex>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <Flex direction="column" gap="3">
        <Field label="ชื่อที่แสดง" htmlFor="new-name">
          <TextField.Root id="new-name" name="name" placeholder="เช่น คุณพีท" />
        </Field>
        <Field label="ชื่อผู้ใช้ (ใช้เข้าระบบ)" htmlFor="new-username" hint="a-z, 0-9, จุด, ขีด · 3–32 ตัว">
          <TextField.Root id="new-username" name="username" required autoCapitalize="none" autoComplete="off" />
        </Field>
        <Field label="รหัสผ่าน" htmlFor="new-password" hint="อย่างน้อย 8 ตัวอักษร">
          <TextField.Root id="new-password" name="password" type="password" minLength={8} required autoComplete="new-password" />
        </Field>
        <FormMessage state={state} />
        <Flex gap="3" justify="end" mt="2">
          <Dialog.Close>
            <Button type="button" variant="soft" color="gray">
              ยกเลิก
            </Button>
          </Dialog.Close>
          <SubmitButton pending={pending} pendingText="กำลังเพิ่ม…">
            <UserPlus size={15} /> เพิ่มแอดมิน
          </SubmitButton>
        </Flex>
      </Flex>
    </form>
  );
}
