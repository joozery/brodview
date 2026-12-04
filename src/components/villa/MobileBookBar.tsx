import { thb, type Villa } from "@/data/villas";
import { getDictionary } from "@/i18n/server";
import s from "./Villa.module.css";

/** Sticky bottom bar on phones/tablets that jumps to the booking form. */
export async function MobileBookBar({ villa }: { villa: Villa }) {
  const { t } = await getDictionary();
  return (
    <div className={s.mobileBar}>
      <span>
        <strong>฿{thb.format(villa.price)}</strong> {t.villaPage.perNight}
      </span>
      <a href="#booking" className={s.mobileBarBtn}>
        {t.villaPage.mobileBook}
      </a>
    </div>
  );
}
