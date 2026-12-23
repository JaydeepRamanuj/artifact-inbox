import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Maximize2, MoreVertical } from "lucide-react";
import { getReport, neighbours } from "@/lib/reports";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LocalTime } from "@/components/local-time";
import { StarButton } from "@/components/star-button";
import { ReportFrame } from "@/components/report-frame";
import { ReportMenu } from "./report-menu";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/reports/[id]">) {
  const r = await getReport((await params).id);
  return { title: r ? `${r.title} · Artifact Inbox` : "Not found" };
}

export default async function ReportPage({ params }: PageProps<"/reports/[id]">) {
  const { id } = await params;
  const r = await getReport(id);
  if (!r) notFound();
  const { older, newer } = await neighbours(r);
  const icon = cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-10");

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-1 px-2 py-2 sm:px-4">
          <Link href="/" className={icon} aria-label="Back to inbox">
            <ArrowLeft className="size-5" />
          </Link>
          <div className="min-w-0 flex-1 px-1">
            <h1 className="truncate text-base font-semibold leading-tight">{r.title}</h1>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Link href={`/?task=${encodeURIComponent(r.task)}`}>
                <Badge variant="outline" className="hover:bg-muted">{r.task}</Badge>
              </Link>
              <span className="truncate whitespace-nowrap"><LocalTime iso={r.created_at.toISOString()} /></span>
            </div>
          </div>
          <Nav href={older && `/reports/${older}`} label="Older run in this task" className={icon}>
            <ChevronLeft className="size-5" />
          </Nav>
          <Nav href={newer && `/reports/${newer}`} label="Newer run in this task" className={icon}>
            <ChevronRight className="size-5" />
          </Nav>
          <StarButton id={r.id} starred={r.starred} />
          <a href={`/r/${r.id}`} target="_blank" rel="noopener" className={cn(icon, "hidden sm:inline-flex")} aria-label="Open full page" title="Open full page">
            <Maximize2 className="size-5" />
          </a>
          {r.artifact_url && (
            <a href={r.artifact_url} target="_blank" rel="noopener noreferrer" className={cn(icon, "hidden sm:inline-flex")} aria-label="Open original artifact on claude.ai" title="Open original artifact on claude.ai">
              <ExternalLink className="size-5" />
            </a>
          )}
          <ReportMenu id={r.id} artifactUrl={r.artifact_url} trigger={<MoreVertical className="size-5" />} />
        </div>
      </header>
      {r.summary && (
        <p className="mx-auto w-full max-w-6xl px-4 pt-3 text-sm text-muted-foreground">{r.summary}</p>
      )}
      <ReportFrame id={r.id} title={r.title} unread={!r.read_at} />
    </div>
  );
}

function Nav({ href, label, className, children }: { href: string | null; label: string; className: string; children: React.ReactNode }) {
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
