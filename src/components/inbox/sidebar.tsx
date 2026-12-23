import Link from "next/link";
import { Inbox, LogOut, Star, CircleDot } from "lucide-react";
import { logout } from "@/app/actions";
import { qs, type Filters } from "@/lib/filters";
import { taskColor, taskLabel } from "@/lib/task-color";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand";
import { LinkPending } from "@/components/link-pending";

type Task = { task: string; total: number; unread: number };

export function Sidebar({
  f,
  tasks,
  counts,
}: {
  f: Filters;
  tasks: Task[];
  counts: { all: number; unread: number; starred: number };
}) {
  const views = [
    { view: "all", label: "All reports", icon: Inbox, count: counts.all },
    { view: "unread", label: "Unread", icon: CircleDot, count: counts.unread },
    { view: "starred", label: "Starred", icon: Star, count: counts.starred },
  ] as const;

  return (
    <aside className="hidden h-dvh w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <BrandMark />
        <span className="text-[15px] font-semibold tracking-tight">Artifact Inbox</span>
      </div>

      <nav className="flex flex-col gap-0.5 px-3 pt-2" aria-label="Views">
        {views.map((v) => (
          <SideLink
            key={v.view}
            href={`/${qs({ ...f, page: 1 }, { view: v.view, task: undefined, q: undefined })}`}
            active={f.view === v.view && !f.task && !f.q}
            count={v.count}
            highlight={v.view === "unread"}
          >
            <v.icon className="size-4 opacity-70" />
            {v.label}
          </SideLink>
        ))}
      </nav>

      <div className="mt-7 flex items-center justify-between px-6 pb-2 text-xs font-medium text-sidebar-foreground/50">
        <span>Tasks</span>
        <span className="tabular-nums">{tasks.length}</span>
      </div>
      <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-4" aria-label="Tasks">
        {tasks.map((t) => (
          <SideLink
            key={t.task}
            href={`/${qs({ ...f, page: 1 }, { task: t.task, view: undefined, q: undefined })}`}
            active={f.task === t.task}
            count={t.unread || undefined}
            highlight
            title={t.task}
          >
            <span className="size-2 shrink-0 rounded-full" style={{ background: taskColor(t.task) }} />
            <span className="truncate">{taskLabel(t.task)}</span>
          </SideLink>
        ))}
        {tasks.length === 0 && (
          <p className="px-3 py-2 text-sm text-sidebar-foreground/50">Tasks appear here after their first report.</p>
        )}
      </nav>

      <form action={logout} className="border-t border-sidebar-border p-3">
        <button className="flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none">
          <LogOut className="size-4" /> Sign out
        </button>
      </form>
    </aside>
  );
}

function SideLink({
  href,
  active,
  count,
  highlight,
  title,
  children,
}: {
  href: string;
  active: boolean;
  count?: number;
  highlight?: boolean;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      title={title}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none",
        active && "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
      )}
    >
      {children}
      <LinkPending />
      {!!count && (
        <span
          className={cn(
            "ml-auto min-w-6 rounded-full px-1.5 text-center text-[11px] font-medium tabular-nums leading-5",
            highlight ? "bg-sidebar-primary/20 text-sidebar-primary" : "text-sidebar-foreground/45",
          )}
        >
          {count}
        </span>
      )}
    </Link>
  );
}
