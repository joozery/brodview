type Plain = Record<string, unknown>;

const isPlain = (v: unknown): v is Plain => typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Overlays `override` on `base`. Only keys that exist in `base` are taken, and only when the
 * value has the same shape, so a stale or broken override can never remove text from the site.
 */
export function mergeDefined<T>(base: T, override: unknown): T {
  if (override === undefined || override === null) return base;
  if (isPlain(base)) {
    if (!isPlain(override)) return base;
    const out: Plain = { ...base };
    for (const key of Object.keys(base)) out[key] = mergeDefined(base[key], override[key]);
    return out as T;
  }
  if (Array.isArray(base)) {
    return (Array.isArray(override) && override.every((x) => typeof x === "string") ? override : base) as T;
  }
  if (typeof base === "string") return (typeof override === "string" ? override : base) as T;
  return base;
}
