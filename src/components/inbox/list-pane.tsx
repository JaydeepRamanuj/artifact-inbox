import Link from "next/link";
import { Suspense } from "react";
import { CheckCheck, LogOut, Search, X } from "lucide-react";
import { logout, readAll } from "@/app/actions";
import { qs, type Filters } from "@/lib/filters";
import type { ReportMeta } from "@/lib/reports";
import { taskColor, taskLabel } from "@/lib/task-color";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TaskSelect } from "@/components/task-select";
import { ReportList } from "./report-list";
import { BrandMark } from "./brand";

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
      {/* Mobile brand bar */}
      <div className="flex h-14 items-center gap-2.5 border-b px-4 lg:hidden">
        <BrandMark className="size-7" />
        <span className="font-semibold tracking-tight">Artifact Inbox</span>
        <form action={logout} className="ml-auto">
          <Button variant="ghost" size="icon" className="size-10" aria-label="Sign out">
            <LogOut className="size-[18px]" />
          </Button>
        </form>
      </div>

      <header className="flex flex-col gap-3 px-5 pt-5 pb-3 lg:pt-6">
        <div className="flex items-center gap-2.5">
          {f.task && <span className="size-2.5 rounded-full" style={{ background: taskColor(f.task) }} />}
          <h1 className="min-w-0 truncate text-2xl font-semibold">{title}</h1>
          {unread > 0 && (
            <form action={readAll.bind(null, f.task)} className="ml-auto">
              <Button
                variant="ghost"
                size="sm"
                className="h-9 gap-1.5 rounded-lg text-muted-foreground"
                title={f.task ? "Mark this task's reports as read" : "Mark everything as read"}
              >
                <CheckCheck className="size-4" />
                <span className="hidden sm:inline">Mark read</span>
              </Button>
            </form>
          )}
        </div>

        <div className="flex flex-col gap-2 lg:hidden">
          <Suspense>
            <TaskSelect tasks={tasks} />
          </Suspense>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1" role="tablist" aria-label="View">
            {(["all", "unread", "starred"] as const).map((v) => (
              <Link
                key={v}
                role="tab"
                aria-selected={f.view === v}
                href={`/${qs({ ...f, page: 1 }, { view: v })}`}
                className={cn(
                  "flex h-9 items-center justify-center rounded-lg text-sm font-medium text-muted-foreground transition-colors",
                  f.view === v && "bg-background text-foreground shadow-sm",
                )}
              >
                {v === "all" ? "All" : VIEW_TITLE[v]}
              </Link>
            ))}
          </div>
        </div>

        <form action="/" className="relative">
          {f.task && <input type="hidden" name="task" value={f.task} />}
          {f.view !== "all" && <input type="hidden" name="view" value={f.view} />}
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            type="search"
            defaultValue={f.q}
            placeholder="Search reports"
            aria-label="Search reports"
            className="h-10 rounded-xl bg-background pr-10 pl-9 text-base shadow-none md:text-sm"
          />
          {f.q && (
            <Link
              href={`/${qs({ ...f, page: 1 }, { q: undefined })}`}
              className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </Link>
          )}
        </form>
      </header>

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
