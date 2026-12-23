import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { bearer, isValidApiToken } from "@/lib/auth";
import { baseUrlFrom } from "@/lib/base-url";
import { buildServer } from "@/lib/mcp";

export const maxDuration = 60;

// Stateless Streamable HTTP MCP endpoint: a fresh server + transport per request.
// The connector URL is https://<app>/api/mcp/<MCP_SECRET>; a Bearer header also works.
async function handle(req: Request, ctx: RouteContext<"/api/mcp/[secret]">) {
  const { secret } = await ctx.params;
  if (!isValidApiToken(secret) && !isValidApiToken(bearer(req))) {
    return new Response("Not found", { status: 404 });
  }
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  const server = buildServer(baseUrlFrom(req));
  await server.connect(transport);
  try {
    return await transport.handleRequest(req);
  } finally {
    // JSON responses are complete once handleRequest resolves.
    void server.close();
  }
}

export { handle as GET, handle as POST, handle as DELETE };
