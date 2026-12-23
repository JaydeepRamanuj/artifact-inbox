import Link from "next/link";
import { Suspense } from "react";
import { CheckCheck, Inbox, LogOut, Search } from "lucide-react";
import { listReports, listTasks, type ListFilter } from "@/lib/reports";
import { logout, readAll } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LocalTime } from "@/components/local-time";
import { StarButton } from "@/components/star-button";
import { TaskSelect } from "@/components/task-select";
import { cn } from "@/lib/utils";

export const metadata = { title: "Artifact Inbox" };

const VIEWS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "starred", label: "Starred" },
] as const;

function href(base: Record<string, string | undefined>, patch: Record<string, string | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...base, ...patch })) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `/?${s}` : "/";
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);
  const task = one(sp.task);
  const q = one(sp.q);
  const view = (one(sp.view) ?? "all") as NonNullable<ListFilter["view"]>;
  const page = Number(one(sp.page) ?? 1) || 1;
  const base = { task, q, view: view === "all" ? undefined : view };

  const [tasks, { rows, hasMore }] = await Promise.all([
    listTasks(),
    listReports({ task, q, view, page }),
  ]);
  const unreadTotal = tasks.reduce((n, t) => n + t.unread, 0);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row md:gap-10 md:py-10">
      {/* Sidebar: tasks */}
      <aside className="md:w-60 md:shrink-0">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <Inbox className="size-6" /> Artifact Inbox
          </Link>
          <form action={logout}>
            <Button variant="ghost" size="icon" aria-label="Sign out" className="size-10">
              <LogOut className="size-5" />
            </Button>
          </form>
        </div>

        <div className="mt-5 md:hidden">
          <Suspense>
            <TaskSelect tasks={tasks} />
          </Suspense>
        </div>

        <nav className="mt-8 hidden flex-col gap-0.5 md:flex" aria-label="Tasks">
          <p className="mb-2 px-3 text-xs font-medium text-muted-foreground">Tasks</p>
          <TaskLink href={href(base, { task: undefined, page: undefined })} active={!task} label="All tasks" count={unreadTotal} />
          {tasks.map((t) => (
            <TaskLink
              key={t.task}
              href={href(base, { task: t.task, page: undefined })}
              active={task === t.task}
              label={t.task}
              count={t.unread}
            />
          ))}
          {tasks.length === 0 && <p className="px-3 text-sm text-muted-foreground">None yet</p>}
        </nav>
      </aside>

      {/* Main list */}
      <main className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <form action="/" className="relative flex-1">
            {task && <input type="hidden" name="task" value={task} />}
            {base.view && <input type="hidden" name="view" value={base.view} />}
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Search titles, summaries and content"
              className="h-10 pl-9 text-base"
              aria-label="Search reports"
            />
          </form>
          <div className="flex items-center gap-1">
            {VIEWS.map((v) => (
              <Link
                key={v.value}
                href={href(base, { view: v.value === "all" ? undefined : v.value, page: undefined })}
                className={cn(
                  buttonVariants({ variant: view === v.value ? "secondary" : "ghost" }),
                  "h-10 px-3",
                )}
                aria-current={view === v.value ? "page" : undefined}
              >
                {v.label}
              </Link>
            ))}
            {unreadTotal > 0 && (
              <form action={readAll.bind(null, task)}>
                <Button variant="ghost" size="icon" className="size-10" aria-label="Mark all as read" title="Mark all as read">
                  <CheckCheck className="size-5" />
                </Button>
              </form>
            )}
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState filtered={!!(task || q || view !== "all")} />
        ) : (
          <ul className="flex flex-col divide-y rounded-xl border">
            {rows.map((r) => (
              <li key={r.id} className="relative flex items-start gap-3 p-4 transition-colors hover:bg-muted/50">
                <span
                  className={cn("mt-2 size-2 shrink-0 rounded-full", r.read_at ? "bg-transparent" : "bg-primary")}
                  aria-label={r.read_at ? undefined : "Unread"}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <Badge variant="outline">{r.task}</Badge>
                    <LocalTime iso={r.created_at.toISOString()} />
                  </div>
                  <Link
                    href={`/reports/${r.id}`}
                    className={cn(
                      "mt-1 block text-base leading-snug after:absolute after:inset-0",
                      r.read_at ? "font-normal" : "font-semibold",
                    )}
                  >
                    {r.title}
                  </Link>
                  {r.summary && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{r.summary}</p>
                  )}
                </div>
                <div className="relative z-10">
                  <StarButton id={r.id} starred={r.starred} />
                </div>
              </li>
            ))}
          </ul>
        )}

        {(page > 1 || hasMore) && (
          <div className="flex justify-between">
            {page > 1 ? (
              <Link href={href(base, { page: String(page - 1) })} className={buttonVariants({ variant: "outline" })}>
                Newer
              </Link>
            ) : <span />}
            {hasMore && (
              <Link href={href(base, { page: String(page + 1) })} className={buttonVariants({ variant: "outline" })}>
                Older
              </Link>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function TaskLink({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted",
        active && "bg-muted font-medium",
      )}
    >
      <span className="truncate">{label}</span>
      {count > 0 && <span className="text-xs tabular-nums text-muted-foreground">{count}</span>}
    </Link>
  );
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="rounded-xl border border-dashed p-10 text-center">
      <p className="font-medium">{filtered ? "Nothing matches these filters." : "No reports yet."}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        {filtered
          ? "Try another task, view or search."
          : "Add this app's MCP connector to your Claude scheduled tasks and ask them to finish with post_report. Their pages will land here."}
      </p>
    </div>
  );
}

// Private, per-request data: render on demand instead of prerendering.
export const instant = false;
