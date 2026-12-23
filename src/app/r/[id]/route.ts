import { getReport } from "@/lib/reports";


// Raw report HTML. Served with a CSP `sandbox` directive, so even when opened
// directly it runs in an opaque origin: it cannot read this app's cookies,
// storage or API, and it cannot call out to other servers.
const CDN = "https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://unpkg.com";
const CSP = [
  "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals",
  "default-src 'none'",
  `script-src 'unsafe-inline' 'unsafe-eval' blob: ${CDN} https://cdn.tailwindcss.com https://code.jquery.com https://cdn.plot.ly`,
  `style-src 'unsafe-inline' https://fonts.googleapis.com ${CDN}`,
  `font-src data: https://fonts.gstatic.com ${CDN}`,
  "img-src data: blob:",
  "media-src data: blob:",
  `connect-src ${CDN}`,
  "worker-src blob:",
  "frame-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
  "frame-ancestors 'self'",
].join("; ");

// Injected into every report: reports its height to the parent, applies the
// app's theme, and opens external links in a new tab.
const BRIDGE = `<script data-inbox-bridge>(()=>{try{
const t=new URLSearchParams(location.search).get('theme');
if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;
addEventListener('message',e=>{if(e.source===parent&&e.data&&e.data.inboxTheme)document.documentElement.dataset.theme=e.data.inboxTheme});
let last=0;const send=()=>{const h=Math.ceil(Math.max(document.documentElement.scrollHeight,document.body?document.body.scrollHeight:0));if(h!==last){last=h;parent.postMessage({inboxHeight:h},'*')}};
new ResizeObserver(send).observe(document.documentElement);addEventListener('load',send);setTimeout(send,300);setTimeout(send,1500);
addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');if(!h||h.startsWith('#')||h.startsWith('javascript:'))return;a.target='_blank';a.rel='noopener noreferrer'},true);
}catch(e){}})()</script>`;

function inject(html: string) {
  const i = html.search(/<\/body>/i);
  return i >= 0 ? html.slice(0, i) + BRIDGE + html.slice(i) : html + BRIDGE;
}

export async function GET(_req: Request, ctx: RouteContext<"/r/[id]">) {
  const { id } = await ctx.params;
  const report = await getReport(id);
  if (!report) return new Response("Not found", { status: 404 });
  return new Response(inject(report.html), {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "content-security-policy": CSP,
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
      "cache-control": "private, max-age=3600",
    },
  });
}
