import type { ListFilter } from "./reports";

export type Filters = { task?: string; q?: string; view: NonNullable<ListFilter["view"]>; page: number };

type SP = Record<string, string | string[] | undefined>;

export function parseFilters(sp: SP): Filters {
  const one = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);
  const v = one(sp.view);
  return {
    task: one(sp.task),
    q: one(sp.q),
    view: v === "unread" || v === "starred" ? v : "all",
    page: Math.max(1, Number(one(sp.page) ?? 1) || 1),
  };
}

/** Query string for the given filters plus overrides; empty values are dropped. */
export function qs(f: Filters, patch: Partial<Record<keyof Filters, string | number | undefined>> = {}) {
  const merged: Record<string, string | number | undefined> = {
    task: f.task,
    q: f.q,
    view: f.view === "all" ? undefined : f.view,
    page: f.page > 1 ? f.page : undefined,
    ...patch,
  };
  if (merged.view === "all") merged.view = undefined;
  if (merged.page === 1 || merged.page === "1") merged.page = undefined;
  const p = new URLSearchParams();
  for (const [k, val] of Object.entries(merged)) if (val !== undefined && val !== "") p.set(k, String(val));
  const s = p.toString();
  return s ? `?${s}` : "";
}
