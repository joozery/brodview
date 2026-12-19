import { mergeDefined } from "@/lib/content/merge";
import { fieldName } from "@/lib/admin/sections";

export type ContentField = {
  name: string;
  label: string;
  /** Heading of the nested group this field starts, e.g. "features › luxury". */
  group?: string;
  value: string;
  builtIn: string;
  kind: "text" | "long" | "list";
};

const humanize = (key: string) =>
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());

/** Flattens a dictionary section into form fields, current text first and built-in text for reference. */
export function sectionFields(section: string, builtIn: unknown, override: unknown): ContentField[] {
  const current = mergeDefined(builtIn, override);
  const out: ContentField[] = [];

  function walk(base: unknown, value: unknown, path: string[], group: string[]) {
    if (typeof base === "string") {
      const v = typeof value === "string" ? value : base;
      out.push({
        name: fieldName(path),
        label: humanize(path[path.length - 1]),
        value: v,
        builtIn: base,
        kind: base.length > 90 || v.length > 90 ? "long" : "text",
      });
    } else if (Array.isArray(base)) {
      out.push({
        name: fieldName(path),
        label: humanize(path[path.length - 1]),
        value: (Array.isArray(value) ? value : base).join("\n"),
        builtIn: base.join("\n"),
        kind: "list",
      });
    } else if (base && typeof base === "object") {
      const start = out.length;
      for (const [key, child] of Object.entries(base)) {
        walk(child, (value as Record<string, unknown> | undefined)?.[key], [...path, key], [...group, humanize(key)]);
      }
      // label the first field of every nested object (not the section root) with its group
      // (the deepest group wins, so "Features › Luxury" isn't overwritten by "Features")
      if (group.length && out[start] && !out[start].group) out[start].group = group.join(" › ");
    }
  }

  walk(builtIn, current, [section], []);
  return out;
}
