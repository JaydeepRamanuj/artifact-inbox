"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { CheckCheck, LogOut, Search, X } from "lucide-react";
import { logout, readAll } from "@/app/actions";
import { qs, type Filters } from "@/lib/filters";
import { taskColor } from "@/lib/task-color";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskSelect } from "@/components/task-select";
import { BrandMark } from "./brand";

const VIEWS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "starred", label: "Starred" },
];

export function ListHeader({
  f,
  title,
  tasks,
  unread,
}: {
  f: Filters;
  title: string;
  tasks: { task: string; unread: number }[];
  unread: number;
}) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(!!f.q);
  const icon = "size-10 rounded-lg text-muted-foreground";

  const markRead =
    unread > 0 ? (
      <form action={readAll.bind(null, f.task)}>
        <Button
          variant="ghost"
          size="icon"
          className={icon}
          aria-label={f.task ? "Mark this task's reports as read" : "Mark everything as read"}
          title={f.task ? "Mark this task's reports as read" : "Mark everything as read"}
        >
          <CheckCheck className="size-[18px]" />
        </Button>
      </form>
    ) : null;

  const search = (
    <form action="/" className="relative">
      {f.task && <input type="hidden" name="task" value={f.task} />}
      {f.view !== "all" && <input type="hidden" name="view" value={f.view} />}
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        name="q"
        type="search"
        defaultValue={f.q}
        autoFocus={searchOpen && !f.q}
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
  );

  return (
    <>
      {/* Phones and tablets: two compact rows */}
      <header className="flex flex-col gap-2 border-b px-3 pt-2 pb-2.5 lg:hidden">
        <div className="flex h-11 items-center gap-1.5">
          <BrandMark className="size-7" />
          <h1 className="ml-1 flex min-w-0 items-center gap-2 truncate text-lg font-semibold">
            {f.task && <span className="size-2 shrink-0 rounded-full" style={{ background: taskColor(f.task) }} />}
            <span className="truncate">{title}</span>
          </h1>
          <div className="ml-auto flex items-center">
            <Button
              variant="ghost"
              size="icon"
              className={icon}
              aria-label={searchOpen ? "Close search" : "Search"}
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((o) => !o)}
            >
              {searchOpen ? <X className="size-[18px]" /> : <Search className="size-[18px]" />}
            </Button>
            {markRead}
            <form action={logout}>
              <Button variant="ghost" size="icon" className={icon} aria-label="Sign out" title="Sign out">
                <LogOut className="size-[18px]" />
              </Button>
            </form>
          </div>
        </div>
        {searchOpen && search}
        <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2">
          <Suspense>
            <TaskSelect tasks={tasks} />
          </Suspense>
          <Select
            items={VIEWS}
            value={f.view}
            onValueChange={(v) => router.push(`/${qs({ ...f, page: 1 }, { view: String(v) })}`)}
          >
            <SelectTrigger className="h-10 w-full rounded-xl bg-background" aria-label="View">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {VIEWS.map((v) => (
                <SelectItem key={v.value} value={v.value} className="h-10">
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>

      {/* Desktop */}
      <header className="hidden flex-col gap-3 px-5 pt-6 pb-3 lg:flex">
        <div className="flex items-center gap-2.5">
          {f.task && <span className="size-2.5 rounded-full" style={{ background: taskColor(f.task) }} />}
          <h1 className="min-w-0 truncate text-2xl font-semibold">{title}</h1>
          <div className="ml-auto">{markRead}</div>
        </div>
        {search}
      </header>
    </>
  );
}
