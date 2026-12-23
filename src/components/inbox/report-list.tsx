"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { StarButton } from "@/components/star-button";
import { LinkPending } from "@/components/link-pending";
import { taskColor, taskLabel } from "@/lib/task-color";
import { cn } from "@/lib/utils";

export type ListItem = {
  id: string;
  task: string;
  title: string;
  summary: string;
  created_at: string;
  unread: boolean;
  starred: boolean;
};

const noop = () => () => {};

/** Report rows grouped under day headings in the viewer's own time zone. */
export function ReportList({
  items,
  selectedId,
  query,
  showTask,
}: {
  items: ListItem[];
  selectedId?: string;
  query: string;
  showTask: boolean;
}) {
  const local = useSyncExternalStore(noop, () => true, () => false);
  const groups: { label: string; items: ListItem[] }[] = [];
  for (const it of items) {
    const label = dayLabel(it.created_at, local);
    const g = groups.at(-1);
    if (g?.label === label) g.items.push(it);
    else groups.push({ label, items: [it] });
  }

  return (
    <div className="flex flex-col pb-6">
      {groups.map((g) => (
        <section key={g.label} aria-label={g.label}>
          <h2 className="sticky top-0 z-10 bg-pane/90 px-5 pt-5 pb-2 text-xs font-medium text-muted-foreground backdrop-blur">
            {g.label}
          </h2>
          <ul className="flex flex-col gap-1 px-2.5">
            {g.items.map((r) => (
              <Row key={r.id} r={r} selected={r.id === selectedId} query={query} showTask={showTask} local={local} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Row({
  r,
  selected,
  query,
  showTask,
  local,
}: {
  r: ListItem;
  selected: boolean;
  query: string;
  showTask: boolean;
  local: boolean;
}) {
  return (
    <li
      className={cn(
        "group relative rounded-xl px-3 py-3 transition-colors",
        selected
          ? "bg-background shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_var(--border)]"
          : "hover:bg-muted/70",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-[7px] flex size-2 shrink-0 items-center justify-center">
          {r.unread && <span className="size-2 rounded-full bg-primary" aria-label="Unread" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {showTask && (
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="size-1.5 shrink-0 rounded-full" style={{ background: taskColor(r.task) }} />
                <span className="truncate font-medium text-foreground/70">{taskLabel(r.task)}</span>
              </span>
            )}
            <time dateTime={r.created_at} className="ml-auto shrink-0 tabular-nums">
              {timeLabel(r.created_at, local)}
            </time>
          </div>
          <Link
            href={`/reports/${r.id}${query}`}
            className={cn(
              "mt-1 line-clamp-2 block text-[15px] leading-snug outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring",
              r.unread ? "font-semibold text-foreground" : "font-medium text-foreground/80",
            )}
            aria-current={selected ? "page" : undefined}
          >
            {r.title}
            <LinkPending spinner className="absolute top-[11px] left-[7px] z-10 size-4 rounded-full bg-pane" />
          </Link>
          {r.summary && (
            <p className="mt-1 line-clamp-2 pr-8 text-[13px] leading-relaxed text-muted-foreground">{r.summary}</p>
          )}
        </div>
      </div>
      <div
        className={cn(
          "absolute right-1 bottom-1 z-10 transition-opacity",
          r.starred ? "opacity-100" : "opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100",
        )}
      >
        <StarButton id={r.id} starred={r.starred} size="sm" />
      </div>
    </li>
  );
}

function dayLabel(iso: string, local: boolean) {
  const d = new Date(iso);
  if (!local) return d.toISOString().slice(0, 10);
  const now = new Date();
  const days = Math.round(
    (new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 864e5,
  );
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return d.toLocaleDateString(undefined, { weekday: "long" });
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: d.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
}

function timeLabel(iso: string, local: boolean) {
  const d = new Date(iso);
  if (!local) return iso.slice(11, 16);
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
