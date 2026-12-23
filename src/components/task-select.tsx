"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** Task filter for narrow screens (the sidebar list takes over on wide ones). */
export function TaskSelect({ tasks }: { tasks: { task: string; unread: number }[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const current = params.get("task") ?? "__all";
  const items = [
    { value: "__all", label: "All tasks" },
    ...tasks.map((t) => ({ value: t.task, label: t.unread ? `${t.task} (${t.unread})` : t.task })),
  ];

  return (
    <Select
      items={items}
      value={current}
      onValueChange={(v) => {
        const next = new URLSearchParams(params);
        if (!v || v === "__all") next.delete("task");
        else next.set("task", String(v));
        next.delete("page");
        router.push(`/?${next}`);
      }}
    >
      <SelectTrigger className="h-10 w-full" aria-label="Filter by task">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
