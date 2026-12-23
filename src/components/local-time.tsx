"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Renders a timestamp in the viewer's own time zone (server output is a stable ISO fallback). */
export function LocalTime({ iso, mode = "short" }: { iso: string; mode?: "short" | "full" | "day" }) {
  const text = useSyncExternalStore(
    subscribe,
    () => format(iso, mode),
    () => iso.slice(0, 10),
  );
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {text}
    </time>
  );
}

function format(iso: string, mode: "short" | "full" | "day") {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const yesterday = new Date(now.getTime() - 864e5).toDateString() === d.toDateString();
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  if (mode === "day") {
    if (sameDay) return "Today";
    if (yesterday) return "Yesterday";
    return d.toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: d.getFullYear() === now.getFullYear() ? undefined : "numeric",
    });
  }
  if (mode === "full")
    return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  if (sameDay) return time;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) + ", " + time;
}
