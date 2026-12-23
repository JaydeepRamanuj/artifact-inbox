import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronUp, ExternalLink, Maximize2, MoreHorizontal } from "lucide-react";
import { getReport, neighbours } from "@/lib/reports";
import { parseFilters, qs } from "@/lib/filters";
import { taskColor, taskLabel } from "@/lib/task-color";
import { buttonVariants } from "@/components/ui/button";
import { Shell } from "@/components/inbox/shell";
import { LocalTime } from "@/components/local-time";
import { StarButton } from "@/components/star-button";
import { ReportFrame } from "@/components/report-frame";
import { ReportMenu } from "./report-menu";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/reports/[id]">) {
  const r = await getReport((await params).id);
  return { title: r ? `${r.title} · Artifact Inbox` : "Not found" };
}

export default async function ReportPage({ params, searchParams }: PageProps<"/reports/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const f = parseFilters(sp);
  const r = await getReport(id);
  if (!r) notFound();
  const { older, newer } = await neighbours(r);
  const query = qs(f);
  const icon = cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-10 rounded-lg text-muted-foreground");

  return (
    <Shell f={f} selectedId={r.id}>
      <div className="flex h-14 shrink-0 items-center gap-1 border-b px-2 sm:px-4">
        <Link href={`/${query}`} className={cn(icon, "lg:hidden")} aria-label="Back to reports">
          <ArrowLeft className="size-5" />
        </Link>
        <div className="flex items-center gap-0.5">
          <Step href={newer && `/reports/${newer}${query}`} label="Newer run of this task" className={icon}>
            <ChevronUp className="size-5" />
          </Step>
          <Step href={older && `/reports/${older}${query}`} label="Older run of this task" className={icon}>
            <ChevronDown className="size-5" />
          </Step>
        </div>
        <div className="ml-auto flex items-center gap-0.5">
          <StarButton id={r.id} starred={r.starred} />
          <a href={`/r/${r.id}`} target="_blank" rel="noopener" className={cn(icon, "hidden sm:inline-flex")} aria-label="Open full page" title="Open full page">
            <Maximize2 className="size-[18px]" />
          </a>
          {r.artifact_url && (
            <a href={r.artifact_url} target="_blank" rel="noopener noreferrer" className={cn(icon, "hidden sm:inline-flex")} aria-label="Open on claude.ai" title="Open on claude.ai">
              <ExternalLink className="size-[18px]" />
            </a>
          )}
          <ReportMenu id={r.id} artifactUrl={r.artifact_url} back={`/${query}`} trigger={<MoreHorizontal className="size-5" />} />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <header className="mx-auto w-full max-w-4xl px-5 pt-7 pb-6 sm:px-8 lg:pt-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <Link
              href={`/${qs({ ...f, page: 1 }, { task: r.task, view: undefined, q: undefined })}`}
              className="flex items-center gap-2 font-medium text-foreground/80 hover:text-foreground"
            >
              <span className="size-2 rounded-full" style={{ background: taskColor(r.task) }} />
              {taskLabel(r.task)}
            </Link>
            <span aria-hidden>·</span>
            <LocalTime iso={r.created_at.toISOString()} mode="full" />
          </div>
          <h1 className="mt-3 text-[28px] leading-[1.15] font-semibold sm:text-[34px]">{r.title}</h1>
          {r.summary && <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted-foreground">{r.summary}</p>}
        </header>
        <div className="mx-auto w-full max-w-[1100px] px-0 pb-10 sm:px-6">
          <div className="overflow-hidden border-y bg-card sm:rounded-2xl sm:border sm:shadow-[0_1px_3px_rgb(0_0_0/0.05),0_8px_24px_-12px_rgb(0_0_0/0.12)]">
            <ReportFrame key={r.id} id={r.id} title={r.title} unread={!r.read_at} />
          </div>
        </div>
      </div>
    </Shell>
  );
}

function Step({ href, label, className, children }: { href: string | null; label: string; className: string; children: React.ReactNode }) {
  if (!href)
    return (
      <span className={cn(className, "pointer-events-none opacity-30")} aria-hidden>
        {children}
      </span>
    );
  return (
    <Link href={href} className={className} aria-label={label} title={label}>
      {children}
    </Link>
  );
}

// Private, per-request data: render on demand instead of prerendering.
export const instant = false;
