"use client";

import { useMemo, useState } from "react";
import { Select } from "@radix-ui/themes";
import { SearchX } from "lucide-react";
import { villas } from "@/data/villas";
import { VillaCard } from "@/components/sections/villas/VillaCard";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import s from "./VillaList.module.css";

type Sort = "recommended" | "priceLow" | "priceHigh" | "size";

const bedroomOptions = [...new Set(villas.map((v) => v.bedrooms))].sort((a, b) => a - b);
const guestOptions = [...new Set(villas.map((v) => v.maxGuests))].sort((a, b) => a - b);
// only offer controls that can actually change the list
const showBedrooms = bedroomOptions.length > 1;
const showGuests = guestOptions.length > 1;
const canSortPrice = new Set(villas.map((v) => v.price)).size > 1;
const canSortSize = villas.every((v) => v.size) && new Set(villas.map((v) => v.size)).size > 1;
const showToolbar = showBedrooms || showGuests || canSortPrice || canSortSize;

export function VillaList() {
  const { t } = useI18n();
  const p = t.villasPage;
  const [bedrooms, setBedrooms] = useState<number | null>(null);
  const [guests, setGuests] = useState("any");
  const [sort, setSort] = useState<Sort>("recommended");

  const list = useMemo(() => {
    const minGuests = guests === "any" ? 0 : Number(guests);
    const filtered = villas.filter((v) => (bedrooms === null || v.bedrooms === bedrooms) && v.maxGuests >= minGuests);
    if (sort === "priceLow") return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === "priceHigh") return [...filtered].sort((a, b) => b.price - a.price);
    if (sort === "size") return [...filtered].sort((a, b) => (b.size ?? 0) - (a.size ?? 0));
    return filtered;
  }, [bedrooms, guests, sort]);

  const reset = () => {
    setBedrooms(null);
    setGuests("any");
  };

  return (
    <>
      {showToolbar && (
      <div className={s.toolbar} role="search" aria-label={p.filterLabel}>
        {showBedrooms && (
        <div className={s.group}>
          <span className={s.groupLabel} id="filter-bedrooms">
            {p.bedrooms}
          </span>
          <div className={s.chips} role="group" aria-labelledby="filter-bedrooms">
            <button type="button" className={s.chip} aria-pressed={bedrooms === null} onClick={() => setBedrooms(null)}>
              {p.allBedrooms}
            </button>
            {bedroomOptions.map((n) => (
              <button key={n} type="button" className={s.chip} aria-pressed={bedrooms === n} onClick={() => setBedrooms(n)}>
                {fmt(p.bedroomsOption, { n })}
              </button>
            ))}
          </div>
        </div>
        )}

        {showGuests && (
        <div className={s.group}>
          <span className={s.groupLabel} id="filter-guests">
            {p.guests}
          </span>
          <Select.Root value={guests} onValueChange={setGuests} size="2">
            <Select.Trigger aria-labelledby="filter-guests" className={s.select} radius="full" />
            <Select.Content position="popper">
              <Select.Item value="any">{p.anyGuests}</Select.Item>
              {guestOptions.map((n) => (
                <Select.Item key={n} value={String(n)}>
                  {fmt(p.guestsOption, { n })}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </div>
        )}

        {(canSortPrice || canSortSize) && (
        <div className={`${s.group} ${s.sortGroup}`}>
          <span className={s.groupLabel} id="sort-villas">
            {p.sort}
          </span>
          <Select.Root value={sort} onValueChange={(v) => setSort(v as Sort)} size="2">
            <Select.Trigger aria-labelledby="sort-villas" className={s.select} radius="full" />
            <Select.Content position="popper">
              <Select.Item value="recommended">{p.sortRecommended}</Select.Item>
              {canSortPrice && <Select.Item value="priceLow">{p.sortPriceLow}</Select.Item>}
              {canSortPrice && <Select.Item value="priceHigh">{p.sortPriceHigh}</Select.Item>}
              {canSortSize && <Select.Item value="size">{p.sortSize}</Select.Item>}
            </Select.Content>
          </Select.Root>
        </div>
        )}
      </div>
      )}

      <p className={s.count} aria-live="polite">
        {list.length === 1 ? p.countOne : fmt(p.count, { n: list.length })}
      </p>

      {list.length > 0 ? (
        <div className={s.grid}>
          {list.map((villa) => (
            <VillaCard key={villa.slug} villa={villa} />
          ))}
        </div>
      ) : (
        <div className={s.empty}>
          <SearchX size={32} strokeWidth={1.4} />
          <p>{p.empty}</p>
          <button type="button" className={s.chip} onClick={reset}>
            {p.reset}
          </button>
        </div>
      )}
    </>
  );
}
