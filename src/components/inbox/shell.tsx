import { listReports, sidebarData } from "@/lib/reports";
import type { Filters } from "@/lib/filters";
import { cn } from "@/lib/utils";
import { Sidebar } from "./sidebar";
import { ListPane } from "./list-pane";

export type ShellData = {
  side: Awaited<ReturnType<typeof sidebarData>>;
  list: Awaited<ReturnType<typeof listReports>>;
};

/** Loads everything the sidebar and list need, in parallel. Start it early. */
export async function loadShell(f: Filters): Promise<ShellData> {
  const [side, list] = await Promise.all([sidebarData(), listReports(f)]);
  return { side, list };
}

/**
 * Three panes on wide screens (sidebar, list, reader). On narrow screens the
 * list page shows only the list and a report page shows only the reader.
 */
export function Shell({
  f,
  data,
  selectedId,
  children,
}: {
  f: Filters;
  data: ShellData;
  selectedId?: string;
  children: React.ReactNode;
}) {
  const { tasks, counts } = data.side;
  const unreadHere = f.task ? (tasks.find((t) => t.task === f.task)?.unread ?? 0) : counts.unread;
  const reading = !!selectedId;

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar f={f} tasks={tasks} counts={counts} />
      <ListPane
        f={f}
        rows={data.list.rows}
        hasMore={data.list.hasMore}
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
