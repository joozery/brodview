"use client";

import { startTransition, useEffect, useRef } from "react";
import { Button, Text, TextArea, TextField } from "@radix-ui/themes";
import { RotateCcw } from "lucide-react";
import { resetSection, saveSection } from "@/lib/admin/actions/content";
import { initialActionState } from "@/lib/admin/types";
import { FormMessage, SubmitButton } from "../ui/FormStatus";
import { useActionForm } from "../ui/useActionForm";
import { Panel } from "../ui/Panel";
import type { ContentField } from "./fields";
import s from "../admin.module.css";

type SectionEditorProps = {
  lang: string;
  section: string;
  title: string;
  fields: ContentField[];
  /** True when this section has saved edits (so "reset" has something to undo). */
  edited: boolean;
};

const hasPlaceholder = (text: string) => /\{\w+\}/.test(text);

export function SectionEditor({ lang, section, title, fields, edited }: SectionEditorProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const { state: saveState, pending, onSubmit } = useActionForm(saveSection, initialActionState);
  const { state: resetState, pending: resetting, dispatch: reset } = useActionForm(resetSection, initialActionState);
  const state = (resetState.at ?? 0) > (saveState.at ?? 0) ? resetState : saveState;

  // After a reset the page re-renders with the built-in text as default values; show them.
  useEffect(() => {
    if (resetState.ok) formRef.current?.reset();
  }, [resetState]);

  const onReset = () => {
    const fd = new FormData();
    fd.set("lang", lang);
    fd.set("section", section);
    startTransition(() => reset(fd));
  };

  return (
    <form ref={formRef} onSubmit={onSubmit}>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="section" value={section} />

      <Panel title={title}>
        <div className={s.stack}>
          {fields.map((f) => (
            <div key={f.name} className={s.stack} style={{ gap: 6 }}>
              {f.group && <div className={s.fieldGroup}>{f.group}</div>}
              <div className={s.field}>
                <label htmlFor={f.name}>{f.label}</label>
                {f.kind === "text" ? (
                  <TextField.Root id={f.name} name={f.name} defaultValue={f.value} />
                ) : (
                  <TextArea id={f.name} name={f.name} defaultValue={f.value} rows={f.kind === "list" ? 4 : 3} resize="vertical" />
                )}
                {f.kind === "list" && <span className={s.hint}>หนึ่งบรรทัดต่อหนึ่งรายการ</span>}
                {hasPlaceholder(f.builtIn) && (
                  <span className={s.hint}>
                    คำในวงเล็บปีกกา เช่น <code>{f.builtIn.match(/\{\w+\}/)?.[0]}</code> จะถูกแทนด้วยข้อมูลจริง อย่าลบหรือแปล
                  </span>
                )}
                {f.value !== f.builtIn && (
                  <Text size="1" color="gray">
                    ข้อความเดิม: {f.builtIn}
                  </Text>
                )}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <div className={s.actions}>
        <SubmitButton size="3" pending={pending}>
          บันทึก
        </SubmitButton>
        {edited && (
          <Button type="button" onClick={onReset} loading={resetting} size="3" variant="soft" color="gray">
            <RotateCcw size={15} /> คืนค่าข้อความเดิม
          </Button>
        )}
        <div style={{ flex: 1, minWidth: 200 }}>
          <FormMessage state={state} />
        </div>
      </div>
    </form>
  );
}
