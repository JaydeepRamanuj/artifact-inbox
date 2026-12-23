import "server-only";
import { cache } from "react";
import { db } from "./db";

export const MAX_HTML_BYTES = 4 * 1024 * 1024;
export const PAGE_SIZE = 30;

export type ReportMeta = {
  id: string;
  task: string;
  title: string;
  summary: string;
  tags: string[];
  artifact_url: string | null;
  created_at: Date;
  read_at: Date | null;
  starred: boolean;
};

export type NewReport = {
  task: string;
  title: string;
  summary?: string;
  tags?: string[];
  artifact_url?: string;
  /** For backfills: when the report was originally made. Defaults to now. */
  created_at?: string;
  html: string;
};

/** Normalise a task name into a stable slug, e.g. "Daily News Digest" -> "daily-news-digest". */
export function taskSlug(s: string) {
  return (
    s
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "untitled"
  );
}

/** Rough HTML -> text, used only for search. */
export function htmlToText(html: string) {
  return html
    .replace(/<(script|style|noscript|template)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200_000);
}

export function validateNewReport(r: NewReport): string | null {
  if (!r.html || typeof r.html !== "string") return "html is required";
  if (Buffer.byteLength(r.html, "utf8") > MAX_HTML_BYTES)
    return `html is larger than ${MAX_HTML_BYTES / 1024 / 1024} MB`;
  if (!/<html[\s>]|<!doctype html/i.test(r.html.slice(0, 2000)))
    return "html must be a full HTML document (start with <!DOCTYPE html>)";
  if (!r.title?.trim()) return "title is required";
  if (!r.task?.trim()) return "task is required";
  if (r.artifact_url && !/^https:\/\//.test(r.artifact_url))
    return "artifact_url must be an https URL";
  if (r.created_at !== undefined) {
    const t = Date.parse(r.created_at);
    if (Number.isNaN(t)) return "created_at must be an ISO 8601 date-time";
    if (t > Date.now() + 5 * 60_000) return "created_at cannot be in the future";
  }
  return null;
}

/** Saves a report. A report whose artifact_url is already stored is not saved twice. */
export async function createReport(r: NewReport) {
  const sql = await db();
  if (r.artifact_url) {
    const [dup] = await sql<{ id: string; created_at: Date }[]>`
      SELECT id, created_at FROM reports WHERE artifact_url = ${r.artifact_url} LIMIT 1`;
    if (dup) return { ...dup, duplicate: true };
  }
  const [row] = await sql<{ id: string; created_at: Date }[]>`
    INSERT INTO reports (task, title, summary, tags, artifact_url, html, plain_text, created_at)
    VALUES (
      ${taskSlug(r.task)},
      ${r.title.trim().slice(0, 300)},
      ${(r.summary ?? "").trim().slice(0, 1000)},
      ${(r.tags ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 20)},
      ${r.artifact_url ?? null},
      ${r.html},
      ${htmlToText(r.html)},
      ${r.created_at ? new Date(r.created_at) : sql`now()`}
    )
    RETURNING id, created_at`;
  return { ...row, duplicate: false };
}

export type ListFilter = {
  task?: string;
  q?: string;
  view?: "all" | "unread" | "starred";
  page?: number;
};

export async function listReports(f: ListFilter = {}) {
  const sql = await db();
  const page = Math.max(1, f.page ?? 1);
  const like = f.q ? `%${f.q.replace(/[%_\\]/g, "\\$&")}%` : null;
  const rows = await sql<ReportMeta[]>`
    SELECT id, task, title, summary, tags, artifact_url, created_at, read_at, starred
    FROM reports
    WHERE true
      ${f.task ? sql`AND task = ${f.task}` : sql``}
      ${f.view === "unread" ? sql`AND read_at IS NULL` : sql``}
      ${f.view === "starred" ? sql`AND starred` : sql``}
      ${
        like
          ? sql`AND (title ILIKE ${like} OR summary ILIKE ${like} OR task ILIKE ${like}
                 OR plain_text ILIKE ${like} OR ${f.q!.toLowerCase()} = ANY(tags))`
          : sql``
      }
    ORDER BY created_at DESC
    LIMIT ${PAGE_SIZE + 1} OFFSET ${(page - 1) * PAGE_SIZE}`;
  return { rows: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE, page };
}

export type TaskSummary = { task: string; total: number; unread: number; last_at: Date };
export type Counts = { all: number; unread: number; starred: number };

/** Tasks and overall counts for the sidebar, in one query; shared within a request. */
export const sidebarData = cache(async () => {
  const sql = await db();
  const rows = await sql<(TaskSummary & { starred: number })[]>`
    SELECT task,
           count(*)::int AS total,
           count(*) FILTER (WHERE read_at IS NULL)::int AS unread,
           count(*) FILTER (WHERE starred)::int AS starred,
           max(created_at) AS last_at
    FROM reports GROUP BY task ORDER BY max(created_at) DESC`;
  const counts: Counts = { all: 0, unread: 0, starred: 0 };
  for (const r of rows) {
    counts.all += r.total;
    counts.unread += r.unread;
    counts.starred += r.starred;
  }
  const tasks: TaskSummary[] = rows.map((r) => ({ task: r.task, total: r.total, unread: r.unread, last_at: r.last_at }));
  return { tasks, counts };
});

export async function listTasks() {
  return (await sidebarData()).tasks;
}

export async function counts() {
  return (await sidebarData()).counts;
}

/** Full report including its HTML (for /r/[id] and the MCP get_report tool). */
export async function getReport(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sql = await db();
  const [row] = await sql<(ReportMeta & { html: string })[]>`
    SELECT id, task, title, summary, tags, artifact_url, created_at, read_at, starred, html
    FROM reports WHERE id = ${id}`;
  return row ?? null;
}

/**
 * Report metadata (no HTML) plus the older/newer run of the same task, in one
 * query. Cached per request so the page and its metadata share it.
 */
export const getReportView = cache(async (id: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sql = await db();
  const [row] = await sql<(ReportMeta & { older: string | null; newer: string | null })[]>`
    SELECT r.id, r.task, r.title, r.summary, r.tags, r.artifact_url, r.created_at, r.read_at, r.starred,
      (SELECT o.id FROM reports o WHERE o.task = r.task AND o.created_at < r.created_at
         ORDER BY o.created_at DESC LIMIT 1) AS older,
      (SELECT n.id FROM reports n WHERE n.task = r.task AND n.created_at > r.created_at
         ORDER BY n.created_at ASC LIMIT 1) AS newer
    FROM reports r WHERE r.id = ${id}`;
  return row ?? null;
});

export async function setRead(id: string, read: boolean) {
  const sql = await db();
  await sql`UPDATE reports SET read_at = ${read ? sql`now()` : null} WHERE id = ${id}`;
}

export async function setStarred(id: string, starred: boolean) {
  const sql = await db();
  await sql`UPDATE reports SET starred = ${starred} WHERE id = ${id}`;
}

export async function deleteReport(id: string) {
  const sql = await db();
  await sql`DELETE FROM reports WHERE id = ${id}`;
}

export async function markAllRead(task?: string) {
  const sql = await db();
  await sql`UPDATE reports SET read_at = now()
            WHERE read_at IS NULL ${task ? sql`AND task = ${task}` : sql``}`;
}
