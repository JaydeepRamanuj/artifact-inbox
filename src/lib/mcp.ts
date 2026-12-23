import "server-only";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createReport, getReport, listReports, listTasks, validateNewReport } from "./reports";

const STYLE_GUIDE = `
Write the report exactly as you would write a Claude artifact: ONE complete, self-contained
HTML document that starts with <!DOCTYPE html>, with inline <style> and <script>.
- It is shown inside the user's inbox app in a sandboxed iframe, on desktop and phone.
- Make it responsive (width=device-width viewport meta, nothing wider than 360px on a phone).
- Support light and dark: use CSS light-dark() / prefers-color-scheme, and also honour
  <html data-theme="dark|light"> which the app sets to match its own theme.
- Libraries may load only from cdnjs.cloudflare.com, cdn.jsdelivr.net, unpkg.com,
  cdn.tailwindcss.com, code.jquery.com, cdn.plot.ly; fonts from Google Fonts.
- Images must be inline (data: URIs or SVG). Remote images, fetch() and XHR are blocked.
- Links open in a new tab. alert/confirm/prompt and downloads are not available.`.trim();

export function buildServer(baseUrl: string) {
  const server = new McpServer(
    { name: "artifact-inbox", version: "1.0.0" },
    {
      instructions:
        "Artifact Inbox collects the HTML reports and artifacts that Claude's scheduled tasks produce, " +
        "so the user can read them all in one app. At the end of a scheduled task, call post_report " +
        "with the full HTML of the page you made. Use the same `task` name on every run of one task.",
    },
  );

  server.registerTool(
    "post_report",
    {
      title: "Post a report to the inbox",
      description:
        "Save an HTML report or artifact to the user's Artifact Inbox, where they read every scheduled " +
        "task's output in one place. Call this once at the end of each scheduled-task run.\n\n" +
        STYLE_GUIDE,
      inputSchema: {
        task: z
          .string()
          .min(1)
          .describe(
            "Stable name of the scheduled task, identical on every run, e.g. 'daily-news-digest'. Used for grouping and filters.",
          ),
        title: z.string().min(1).max(300).describe("Title for this run, e.g. 'AI news, 23 Dec 2026'."),
        summary: z
          .string()
          .max(1000)
          .optional()
          .describe("One or two plain-text sentences shown in the list and in notifications."),
        tags: z.array(z.string()).max(20).optional().describe("Optional short tags for filtering."),
        artifact_url: z
          .string()
          .optional()
          .describe("If you also published this as a claude.ai artifact, its URL, kept as a backlink."),
        created_at: z
          .string()
          .optional()
          .describe("Only when backfilling an older report: when it was originally made (ISO 8601). Leave out for new runs."),
        html: z.string().min(1).describe("The full self-contained HTML document."),
      },
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (args) => {
      const err = validateNewReport(args);
      if (err) return { isError: true, content: [{ type: "text", text: `Not saved: ${err}` }] };
      const row = await createReport(args);
      const url = `${baseUrl}/reports/${row.id}`;
      return {
        content: [
          {
            type: "text",
            text: row.duplicate ? `Already in the inbox (same artifact_url): ${url}` : `Saved to the inbox: ${url}`,
          },
        ],
        structuredContent: { id: row.id, url, created_at: row.created_at.toISOString(), duplicate: row.duplicate },
      };
    },
  );

  server.registerTool(
    "list_reports",
    {
      title: "List inbox reports",
      description:
        "List recent reports in the inbox (newest first), optionally for one task. Use it to compare " +
        "with what earlier runs of a task already reported, so you can avoid repeating items.",
      inputSchema: {
        task: z.string().optional().describe("Task name to filter by."),
        query: z.string().optional().describe("Text to search for in titles, summaries and content."),
        limit: z.number().int().min(1).max(30).optional().describe("Default 10."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ task, query, limit }) => {
      const { rows } = await listReports({ task, q: query });
      const items = rows.slice(0, limit ?? 10).map((r) => ({
        id: r.id,
        task: r.task,
        title: r.title,
        summary: r.summary,
        tags: r.tags,
        created_at: r.created_at.toISOString(),
        url: `${baseUrl}/reports/${r.id}`,
      }));
      return {
        content: [{ type: "text", text: JSON.stringify(items, null, 2) }],
        structuredContent: { items },
      };
    },
  );

  server.registerTool(
    "list_tasks",
    {
      title: "List tasks in the inbox",
      description: "List the task names that have posted reports, with counts and the last run time.",
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () => {
      const tasks = (await listTasks()).map((t) => ({ ...t, last_at: t.last_at.toISOString() }));
      return {
        content: [{ type: "text", text: JSON.stringify(tasks, null, 2) }],
        structuredContent: { tasks },
      };
    },
  );

  server.registerTool(
    "get_report",
    {
      title: "Read one report",
      description:
        "Read one report by id. Returns its metadata and, if include_html is true, its full HTML.",
      inputSchema: {
        id: z.string().describe("Report id from post_report or list_reports."),
        include_html: z.boolean().optional(),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ id, include_html }) => {
      const r = await getReport(id);
      if (!r) return { isError: true, content: [{ type: "text", text: "No report with that id." }] };
      const { html, ...meta } = r;
      const out = { ...meta, created_at: meta.created_at.toISOString(), ...(include_html ? { html } : {}) };
      return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
    },
  );

  return server;
}
