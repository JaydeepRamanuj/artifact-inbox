import { Plug } from "lucide-react";
import { parseFilters } from "@/lib/filters";
import { counts, listTasks } from "@/lib/reports";
import { Shell } from "@/components/inbox/shell";

export const metadata = { title: "Artifact Inbox" };

export default async function Home({ searchParams }: PageProps<"/">) {
  const f = parseFilters(await searchParams);
  const [c, tasks] = await Promise.all([counts(), listTasks()]);

  return (
    <Shell f={f}>
      <div className="flex flex-1 items-center justify-center p-10">
        <div className="w-full max-w-md text-center">
          <StackArt />
          <h2 className="mt-8 text-2xl font-semibold">
            {c.all === 0 ? "Waiting for your first report" : "Pick a report to read"}
          </h2>
          <p className="mt-2 text-[15px] text-muted-foreground">
            {c.all === 0
              ? "Ask a scheduled task to finish with post_report and its page shows up here."
              : "Everything your scheduled tasks send lands in this inbox."}
          </p>
          {c.all > 0 && (
            <dl className="mt-8 grid grid-cols-3 divide-x rounded-2xl border bg-pane">
              {[
                ["Reports", c.all],
                ["Unread", c.unread],
                ["Tasks", tasks.length],
              ].map(([k, v]) => (
                <div key={k} className="px-4 py-4">
                  <dd className="text-2xl font-semibold tabular-nums">{v}</dd>
                  <dt className="mt-0.5 text-xs text-muted-foreground">{k}</dt>
                </div>
              ))}
            </dl>
          )}
          {c.all === 0 && (
            <div className="mt-8 flex items-start gap-3 rounded-2xl border bg-pane p-4 text-left text-sm">
              <Plug className="mt-0.5 size-4 shrink-0 text-primary" />
              <p className="text-muted-foreground">
                Connector URL: <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">/api/mcp/&lt;MCP_SECRET&gt;</code>.
                Add it under Settings → Connectors in claude.ai, then turn it on for your scheduled tasks.
              </p>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}

/** Stacked report pages: decorative. */
function StackArt() {
  return (
    <div className="relative mx-auto h-36 w-56" aria-hidden>
      <div className="absolute inset-x-8 top-0 h-28 rounded-2xl border bg-card opacity-50 shadow-sm" />
      <div className="absolute inset-x-4 top-3 h-28 rounded-2xl border bg-card opacity-80 shadow-sm" />
      <div className="absolute inset-x-0 top-7 h-28 overflow-hidden rounded-2xl border bg-card shadow-lg">
        <div className="h-9 bg-primary" />
        <div className="space-y-2 p-4">
          <div className="h-2 w-3/4 rounded-full bg-muted-foreground/25" />
          <div className="h-2 w-1/2 rounded-full bg-muted-foreground/15" />
          <div className="h-2 w-2/3 rounded-full bg-muted-foreground/15" />
        </div>
      </div>
    </div>
  );
}

// Private, per-request data: render on demand instead of prerendering.
export const instant = false;
