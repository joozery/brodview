import { amenityIcons } from "@/data/villas";
import { dictionaries } from "@/i18n/dictionaries";

/** Amenity checkboxes for the villa form, labelled in Thai. */
export const amenityOptions = Object.keys(amenityIcons).map((key) => ({
  key,
  label: dictionaries.th.amenities[key as keyof typeof amenityIcons],
}));
