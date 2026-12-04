"use client";

import { useActionState, useState } from "react";
import { Button, Callout, Select, TextArea, TextField } from "@radix-ui/themes";
import { AlertCircle, ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
import { thb, villas, type Villa } from "@/data/villas";
import { submitBooking } from "@/lib/booking/actions";
import { initialBookingState, type BookingField } from "@/lib/booking/types";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import s from "./BookingForm.module.css";

type BookingFormProps = {
  /** Fixed villa (detail page). Without it the form shows a villa picker. */
  villa?: Villa;
  /** "grid": compact two-column form; "stack": single column with phone, message and price summary */
  layout?: "grid" | "stack";
};

const DAY_MS = 86_400_000;

function nightsBetween(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0;
  const n = Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / DAY_MS);
  return n > 0 ? n : 0;
}

// Set the earliest selectable date when the picker is used, so no date is computed during render.
function setMinToday(e: React.FocusEvent<HTMLInputElement> | React.PointerEvent<HTMLInputElement>) {
  const d = new Date();
  e.currentTarget.min = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Booking / inquiry form. Remounts after "send another" so it starts clean. */
export function BookingForm(props: BookingFormProps) {
  const [round, setRound] = useState(0);
  return <BookingFormInner key={round} {...props} onReset={() => setRound((r) => r + 1)} />;
}

function BookingFormInner({ villa, layout = "stack", onReset }: BookingFormProps & { onReset: () => void }) {
  const { lang, t } = useI18n();
  const f = t.form;
  const [state, formAction, pending] = useActionState(submitBooking, initialBookingState);
  const [checkIn, setCheckIn] = useState(state.values?.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(state.values?.checkOut ?? "");
  // controlled so the choice survives React's automatic form reset after submit
  const [guests, setGuests] = useState(state.values?.guests ?? "");
  const [villaChoice, setVillaChoice] = useState(state.values?.villa ?? "");

  const nights = nightsBetween(checkIn, checkOut);
  const maxGuests = villa?.maxGuests ?? 12;
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};
  const isStack = layout === "stack";

  const fieldProps = (name: BookingField) => ({
    name,
    id: `bk-${name}-${villa?.slug ?? "any"}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `bk-${name}-err` : undefined,
    color: errors[name] ? ("red" as const) : undefined,
  });

  if (state.status === "success") {
    return (
      <div className={s.success} role="status">
        <span className={s.successIcon}>
          <CheckCircle2 size={28} />
        </span>
        <p className={s.successTitle}>{f.sentTitle}</p>
        <p className={s.successText}>{state.message}</p>
        <Button type="button" variant="soft" radius="full" onClick={onReset}>
          <RotateCcw size={14} /> {f.sendAnother}
        </Button>
      </div>
    );
  }

  const label = (name: BookingField, text: string, optional = false) => (
    <label htmlFor={`bk-${name}-${villa?.slug ?? "any"}`} className={s.label}>
      {text}
      {optional ? <span className={s.optional}> {f.optional}</span> : <span className={s.req}> *</span>}
    </label>
  );

  const error = (name: BookingField) =>
    errors[name] ? (
      <span id={`bk-${name}-err`} className={s.error}>
        {errors[name]}
      </span>
    ) : null;

  return (
    <form action={formAction} className={isStack ? `${s.form} ${s.stack}` : `${s.form} ${s.grid}`} noValidate>
      {/* spam trap: hidden from people, often filled by bots */}
      <div className={s.honeypot} aria-hidden>
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="lang" value={lang} />
      {villa && <input type="hidden" name="villa" value={villa.slug} />}

      {state.status === "error" && state.message && (
        <Callout.Root color="red" size="1" className={s.full}>
          <Callout.Icon>
            <AlertCircle size={16} />
          </Callout.Icon>
          <Callout.Text>{state.message}</Callout.Text>
        </Callout.Root>
      )}

      <div className={s.field}>
        {label("name", f.fullName)}
        <TextField.Root {...fieldProps("name")} placeholder={f.namePlaceholder} size="2" defaultValue={values.name} autoComplete="name" required />
        {error("name")}
      </div>

      <div className={s.field}>
        {label("email", f.email)}
        <TextField.Root
          {...fieldProps("email")}
          type="email"
          placeholder={f.emailPlaceholder}
          size="2"
          defaultValue={values.email}
          autoComplete="email"
          required
        />
        {error("email")}
      </div>

      {isStack && (
        <div className={`${s.field} ${s.full}`}>
          {label("phone", f.phone, true)}
          <TextField.Root {...fieldProps("phone")} type="tel" placeholder={f.phonePlaceholder} size="2" defaultValue={values.phone} autoComplete="tel" />
          {error("phone")}
        </div>
      )}

      <div className={s.field}>
        {label("checkIn", f.checkIn)}
        <TextField.Root
          {...fieldProps("checkIn")}
          type="date"
          size="2"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          onFocus={setMinToday}
          onPointerDown={setMinToday}
          required
        />
        {error("checkIn")}
      </div>

      <div className={s.field}>
        {label("checkOut", f.checkOut)}
        <TextField.Root
          {...fieldProps("checkOut")}
          type="date"
          size="2"
          value={checkOut}
          min={checkIn || undefined}
          onChange={(e) => setCheckOut(e.target.value)}
          required
        />
        {error("checkOut")}
      </div>

      <div className={villa ? `${s.field} ${s.full}` : s.field}>
        {label("guests", f.guests)}
        <Select.Root name="guests" size="2" value={guests} onValueChange={setGuests}>
          <Select.Trigger
            id={`bk-guests-${villa?.slug ?? "any"}`}
            placeholder={f.selectGuests}
            color={errors.guests ? "red" : undefined}
            aria-invalid={errors.guests ? true : undefined}
          />
          <Select.Content position="popper">
            {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
              <Select.Item key={n} value={String(n)}>
                {n === 1 ? f.guestOne : fmt(f.guestCount, { n })}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
        {error("guests")}
      </div>

      {!villa && (
        <div className={s.field}>
          {label("villa", f.villa, true)}
          <Select.Root name="villa" size="2" value={villaChoice} onValueChange={setVillaChoice}>
            <Select.Trigger id="bk-villa-any" placeholder={f.anyVilla} />
            <Select.Content position="popper">
              {villas.map((v) => (
                <Select.Item key={v.slug} value={v.slug}>
                  {v.name}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
          {error("villa")}
        </div>
      )}

      {isStack && (
        <div className={`${s.field} ${s.full}`}>
          {label("message", f.message, true)}
          <TextArea
            {...fieldProps("message")}
            placeholder={f.messagePlaceholder}
            rows={3}
            defaultValue={values.message}
            resize="vertical"
          />
          {error("message")}
        </div>
      )}

      {villa && (
        <div className={`${s.summary} ${s.full}`} aria-live="polite">
          {nights > 0 ? (
            <>
              <div className={s.summaryRow}>
                <span>{fmt(nights === 1 ? f.priceLineOne : f.priceLine, { price: thb.format(villa.price), n: nights })}</span>
                <span>฿{thb.format(villa.price * nights)}</span>
              </div>
              <div className={`${s.summaryRow} ${s.summaryTotal}`}>
                <span>{f.estimatedTotal}</span>
                <span>฿{thb.format(villa.price * nights)}</span>
              </div>
            </>
          ) : (
            <span className={s.summaryHint}>{f.chooseDates}</span>
          )}
        </div>
      )}

      <Button type="submit" size="3" radius="full" loading={pending} className={`${s.submit} ${s.full}`}>
        {villa ? f.submitBook : f.submitInquiry} <ArrowRight size={16} />
      </Button>
      <p className={`${s.note} ${s.full}`}>{f.note}</p>
    </form>
  );
}
