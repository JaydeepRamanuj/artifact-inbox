import Link from "next/link";
import { Search } from "lucide-react";
import { qs, type Filters } from "@/lib/filters";
import type { ReportMeta } from "@/lib/reports";
import { taskLabel } from "@/lib/task-color";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { ReportList } from "./report-list";
import { ListHeader } from "./list-header";

const VIEW_TITLE = { all: "All reports", unread: "Unread", starred: "Starred" } as const;

export function ListPane({
  f,
  rows,
  hasMore,
  tasks,
  unread,
  selectedId,
  className,
}: {
  f: Filters;
  rows: ReportMeta[];
  hasMore: boolean;
  tasks: { task: string; unread: number }[];
  unread: number;
  selectedId?: string;
  className?: string;
}) {
  const title = f.task ? taskLabel(f.task) : VIEW_TITLE[f.view];
  const query = qs(f);
  const items = rows.map((r) => ({
    id: r.id,
    task: r.task,
    title: r.title,
    summary: r.summary,
    created_at: r.created_at.toISOString(),
    unread: !r.read_at,
    starred: r.starred,
  }));
  const filtered = !!(f.task || f.q || f.view !== "all");

  return (
    <section
      className={cn("flex h-dvh min-w-0 flex-col bg-pane lg:w-[400px] lg:shrink-0 lg:border-r", className)}
      aria-label="Reports"
    >
      <ListHeader f={f} title={title} tasks={tasks} unread={unread} />

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {items.length === 0 ? (
          <div className="flex flex-col items-center px-8 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-muted">
              <Search className="size-5 text-muted-foreground" />
            </div>
            <p className="mt-4 font-medium">{filtered ? "Nothing here" : "No reports yet"}</p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              {filtered
                ? "No reports match this view or search."
                : "Reports appear here when a scheduled task calls post_report."}
            </p>
          </div>
        ) : (
          <ReportList items={items} selectedId={selectedId} query={query} showTask={!f.task} />
        )}

        {(f.page > 1 || hasMore) && (
          <div className="flex items-center justify-between gap-2 px-5 pb-8">
            {f.page > 1 ? (
              <Link href={`/${qs(f, { page: f.page - 1 })}`} className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-xl")}>
                Newer
              </Link>
            ) : (
              <span />
            )}
            <span className="text-xs text-muted-foreground tabular-nums">Page {f.page}</span>
            {hasMore ? (
              <Link href={`/${qs(f, { page: f.page + 1 })}`} className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-xl")}>
                Older
              </Link>
            ) : (
              <span />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
