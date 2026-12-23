import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronUp, ExternalLink, MoreHorizontal } from "lucide-react";
import { getReportView } from "@/lib/reports";
import { parseFilters, qs } from "@/lib/filters";
import { taskColor, taskLabel } from "@/lib/task-color";
import { buttonVariants } from "@/components/ui/button";
import { Shell, loadShell } from "@/components/inbox/shell";
import { FocusRoot, FocusToggle, HideInFocus, ShowInFocus } from "@/components/inbox/focus";
import { LinkPending } from "@/components/link-pending";
import { LocalTime } from "@/components/local-time";
import { StarButton } from "@/components/star-button";
import { ReportFrame } from "@/components/report-frame";
import { ReportMenu } from "./report-menu";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/reports/[id]">) {
  const r = await getReportView((await params).id);
  return { title: r ? `${r.title} · Artifact Inbox` : "Not found" };
}

export default async function ReportPage({ params, searchParams }: PageProps<"/reports/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const f = parseFilters(sp);
  // One round of queries, all in parallel: report + neighbours, sidebar, list.
  const [r, data] = await Promise.all([getReportView(id), loadShell(f)]);
  if (!r) notFound();
  const query = qs(f);
  const icon = cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-10 rounded-lg text-muted-foreground");

  return (
    <Shell f={f} data={data} selectedId={r.id}>
      <FocusRoot>
        <div className="flex h-14 shrink-0 items-center gap-1 border-b bg-background px-2 sm:px-4">
          <HideInFocus>
            <Link href={`/${query}`} className={cn(icon, "lg:hidden")} aria-label="Back to reports">
              <ArrowLeft className="size-5" />
              <LinkPending />
            </Link>
          </HideInFocus>
          <div className="flex items-center gap-0.5">
            <Step href={r.newer && `/reports/${r.newer}${query}`} label="Newer run of this task" className={icon}>
              <ChevronUp className="size-5" />
            </Step>
            <Step href={r.older && `/reports/${r.older}${query}`} label="Older run of this task" className={icon}>
              <ChevronDown className="size-5" />
            </Step>
          </div>
          <ShowInFocus>
            <p className="min-w-0 flex-1 truncate px-2 text-sm font-medium">{r.title}</p>
          </ShowInFocus>
          <div className="ml-auto flex items-center gap-0.5">
            <StarButton id={r.id} starred={r.starred} />
            {r.artifact_url && (
              <a href={r.artifact_url} target="_blank" rel="noopener noreferrer" className={cn(icon, "hidden sm:inline-flex")} aria-label="Open on claude.ai" title="Open on claude.ai">
                <ExternalLink className="size-[18px]" />
              </a>
            )}
            <FocusToggle />
            <ReportMenu id={r.id} artifactUrl={r.artifact_url} back={`/${query}`} trigger={<MoreHorizontal className="size-5" />} />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <HideInFocus>
            <header className="mx-auto w-full max-w-4xl px-5 pt-7 pb-6 sm:px-8 lg:pt-10">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <Link
                  href={`/${qs({ ...f, page: 1 }, { task: r.task, view: undefined, q: undefined })}`}
                  className="flex items-center gap-2 font-medium text-foreground/80 hover:text-foreground"
                >
                  <span className="size-2 rounded-full" style={{ background: taskColor(r.task) }} />
                  {taskLabel(r.task)}
                  <LinkPending />
                </Link>
                <span aria-hidden>·</span>
                <LocalTime iso={r.created_at.toISOString()} mode="full" />
              </div>
              <h1 className="mt-3 text-[28px] leading-[1.15] font-semibold sm:text-[34px]">{r.title}</h1>
              {r.summary && <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted-foreground">{r.summary}</p>}
            </header>
          </HideInFocus>
          <div className="mx-auto w-full max-w-[1100px] pb-10 sm:px-6 group-data-[focus]/focus:max-w-none group-data-[focus]/focus:p-0">
            <div className="overflow-hidden border-y bg-card sm:rounded-2xl sm:border sm:shadow-[0_1px_3px_rgb(0_0_0/0.05),0_8px_24px_-12px_rgb(0_0_0/0.12)] group-data-[focus]/focus:rounded-none group-data-[focus]/focus:border-0 group-data-[focus]/focus:shadow-none">
              <ReportFrame key={r.id} id={r.id} title={r.title} unread={!r.read_at} />
            </div>
          </div>
        </div>
      </FocusRoot>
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
      <LinkPending />
    </Link>
  );
}

