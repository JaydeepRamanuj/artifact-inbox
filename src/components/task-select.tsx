"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { taskColor, taskLabel } from "@/lib/task-color";

/** Task filter for narrow screens (the sidebar takes over on wide ones). */
export function TaskSelect({ tasks }: { tasks: { task: string; unread: number }[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const current = params.get("task") ?? "__all";
  const items = [
    { value: "__all", label: "All tasks" },
    ...tasks.map((t) => ({ value: t.task, label: taskLabel(t.task) })),
  ];
  const unread = new Map(tasks.map((t) => [t.task, t.unread]));

  return (
    <Select
      items={items}
      value={current}
      onValueChange={(v) => {
        const next = new URLSearchParams();
        const view = params.get("view");
        if (view) next.set("view", view);
        if (v && v !== "__all") next.set("task", String(v));
        const s = next.toString();
        router.push(s ? `/?${s}` : "/");
      }}
    >
      <SelectTrigger className="h-10 w-full rounded-xl bg-background" aria-label="Filter by task">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value} className="h-10">
            {i.value !== "__all" && (
              <span className="size-2 rounded-full" style={{ background: taskColor(i.value) }} />
            )}
            {i.label}
            {!!unread.get(i.value) && (
              <span className="ml-auto text-xs text-muted-foreground tabular-nums">{unread.get(i.value)}</span>
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
