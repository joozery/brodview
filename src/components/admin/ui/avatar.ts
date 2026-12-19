/** Up to two initials, e.g. "Pete Smith" → "PS". */
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

// warm tones that sit well with the brand gold
const COLORS = ["gold", "bronze", "brown", "amber", "orange"] as const;

/** A stable avatar colour per username, so each admin keeps theirs. */
export function avatarColor(seed: string): (typeof COLORS)[number] {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}
