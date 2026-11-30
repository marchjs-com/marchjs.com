// Lists the site hands to March components (a rail's items, the menu, a trail): the component draws their texts itself,
// so the i18n build cannot reach them. tx() shows those fields in the active language. Called inside a prop (`items={tx(rail)}`,
// a getter), it runs again when the language changes, so the component gets the list in the new language.
import { t } from "march";

/** The fields of a list item that people read. */
// (not `group`: a menu matches its groups by name)
const FIELDS = ["label", "sub", "title", "desc", "description", "short", "hint"] as const;

/** The items with their read fields in the active language (other fields, and nested `siblings`, as they are or the same
 * way). `extra`: more fields to show translated (a key-value list's `value`). */
export function tx<T extends object>(items: readonly T[], extra: readonly string[] = []): T[] {
  return items.map((it) => {
    const out = { ...it } as Record<string, unknown>;
    for (const f of [...FIELDS, ...extra]) if (typeof out[f] === "string" && out[f]) out[f] = t(out[f] as string);
    if (Array.isArray(out.siblings)) out.siblings = tx(out.siblings as object[]);
    if (Array.isArray(out.children)) out.children = tx(out.children as object[]);
    return out as T;
  });
}

/** The same items, kept: their read fields become getters that answer in the active language. For a list a component
 * keeps by identity (a panel list: a new object would draw the panel again). */
export function live<T extends object>(items: T[]): T[] {
  for (const it of items) {
    for (const f of FIELDS) {
      const src = (it as Record<string, unknown>)[f];
      if (typeof src === "string" && src) Object.defineProperty(it, f, { get: () => t(src), enumerable: true, configurable: true });
    }
  }
  return items;
}
