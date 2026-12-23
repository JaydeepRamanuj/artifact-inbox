import { counts, listReports, listTasks } from "@/lib/reports";
import type { Filters } from "@/lib/filters";
import { cn } from "@/lib/utils";
import { Sidebar } from "./sidebar";
import { ListPane } from "./list-pane";

/**
 * Three panes on wide screens (sidebar, list, reader). On narrow screens the
 * list page shows only the list and a report page shows only the reader.
 */
export async function Shell({
  f,
  selectedId,
  children,
}: {
  f: Filters;
  selectedId?: string;
  children: React.ReactNode;
}) {
  const [tasks, c, { rows, hasMore }] = await Promise.all([
    listTasks(),
    counts(),
    listReports(f),
  ]);
  const unreadHere = f.task ? (tasks.find((t) => t.task === f.task)?.unread ?? 0) : c.unread;
  const reading = !!selectedId;

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar f={f} tasks={tasks} counts={c} />
      <ListPane
        f={f}
        rows={rows}
        hasMore={hasMore}
        tasks={tasks}
        unread={unreadHere}
        selectedId={selectedId}
        className={cn("w-full", reading && "hidden lg:flex")}
      />
      <main className={cn("min-w-0 flex-1 bg-background", reading ? "flex flex-col" : "hidden lg:flex lg:flex-col")}>
        {children}
      </main>
    </div>
  );
}
