import { bearer, isValidApiToken } from "@/lib/auth";
import { baseUrlFrom } from "@/lib/base-url";
import { createReport, validateNewReport, type NewReport } from "@/lib/reports";


// Plain REST fallback for scripts/curl: POST JSON with Authorization: Bearer <MCP_SECRET>.
export async function POST(req: Request) {
  if (!isValidApiToken(bearer(req))) return Response.json({ error: "unauthorized" }, { status: 401 });
  let body: NewReport;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "body must be JSON" }, { status: 400 });
  }
  const err = validateNewReport(body);
  if (err) return Response.json({ error: err }, { status: 400 });
  const row = await createReport(body);
  return Response.json(
    { id: row.id, url: `${baseUrlFrom(req)}/reports/${row.id}`, duplicate: row.duplicate },
    { status: row.duplicate ? 200 : 201 },
  );
}
