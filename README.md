# Artifact Inbox

One place to read every HTML page your Claude scheduled tasks produce, on desktop or phone, without opening Claude.

Each scheduled task calls this app's MCP tool `post_report` with the full HTML of the page it made, the same kind of single-file page Claude makes as an artifact. The app stores it in Postgres and shows it in a feed. You get filters by task, search, unread and starred views, and a viewer that shows each report in a sandboxed iframe.

```
Scheduled task ──post_report (MCP)──▶ /api/mcp/<MCP_SECRET> ──▶ Postgres ──▶ feed + viewer
```

## Stack

- Next.js 16 (App Router), Tailwind, shadcn/ui
- Postgres through the `postgres` driver. Works with Neon or any other Postgres. The table is created on first use.
- MCP over Streamable HTTP, stateless, with `@modelcontextprotocol/sdk`

## Deploy on Vercel

1. Import this repo in Vercel.
2. Add Postgres: **Storage → Create → Neon** (Marketplace). This sets `DATABASE_URL`.
3. Add environment variables (see `.env.example`):
   - `APP_PASSWORD`: your login password
   - `AUTH_SECRET`: `openssl rand -hex 32`
   - `MCP_SECRET`: `openssl rand -hex 24`
   - `APP_URL` (optional): e.g. `https://your-inbox.vercel.app`
4. Deploy, then open the app and sign in.

## Connect Claude

1. In claude.ai go to **Settings → Connectors → Add custom connector**, and use this URL:
   ```
   https://<your-app>/api/mcp/<MCP_SECRET>
   ```
   No OAuth is needed: the secret in the path is the credential. Treat the URL like a password.
2. Turn on the connector for each scheduled task.
3. Add this to the end of each scheduled task's prompt:
   > When you are done, make the result as a single self-contained HTML page (as you would for an artifact) and save it with the Artifact Inbox `post_report` tool. Use task `<stable-task-name>`, a dated title and a one-line summary. If you also published an artifact, pass its URL as `artifact_url`.

### MCP tools

| Tool | What it does |
|---|---|
| `post_report` | Save `{ task, title, summary?, tags?, artifact_url?, html }`. Returns `{ id, url }`. |
| `list_reports` | Recent reports, optionally filtered by task or a search query. Lets a task see what earlier runs reported. |
| `list_tasks` | Task names with counts and last run time. |
| `get_report` | One report's metadata, plus its HTML if asked. |

### REST fallback

```bash
curl -X POST https://<your-app>/api/reports \
  -H "Authorization: Bearer $MCP_SECRET" -H "content-type: application/json" \
  -d '{"task":"test","title":"Hello","html":"<!DOCTYPE html><html><body><h1>Hi</h1></body></html>"}'
```

## How reports are shown safely

- `/r/<id>` serves the raw HTML with a CSP `sandbox` directive, so the page runs in an opaque origin, even when opened in its own tab. It can't read the app's cookies or storage, and it can't call this app's API.
- `connect-src` allows only the script CDNs that artifacts use. A report can't send data anywhere else, and remote images don't load (same rules as Claude artifacts).
- The viewer iframe is also sandboxed (`allow-scripts` without `allow-same-origin`).
- A small script injected into each report sends its height to the parent (so the frame grows to fit), applies the app's light/dark theme to `<html data-theme>`, and opens links in a new tab.

**Not supported:** artifact features that rely on claude.ai, such as artifact storage/database, connectors or calling Claude from the page. Those pages still render, but those parts won't work.

## Local development

```bash
cp .env.example .env.local   # fill in values; a local Postgres works
npm install
npm run dev
```
