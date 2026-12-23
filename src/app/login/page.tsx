import { LoginForm } from "./login-form";
import { BrandMark } from "@/components/inbox/brand";

export const metadata = { title: "Sign in · Artifact Inbox" };

const SAMPLE = [
  { task: "Daily AI news", title: "Two open-weights releases and a new leaderboard", hue: 266, time: "8:02 AM" },
  { task: "Portfolio check", title: "Up 1.2% on the week; one rebalance flagged", hue: 152, time: "7:30 AM" },
  { task: "Competitor watch", title: "Pricing page changed at three rivals", hue: 24, time: "Yesterday" },
];

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <span className="text-[15px] font-semibold tracking-tight">Artifact Inbox</span>
        </div>

        <div className="relative mx-auto w-full max-w-md" aria-hidden>
          <div className="absolute -inset-16 rounded-full bg-[oklch(0.52_0.21_266/0.25)] blur-3xl" />
          <div className="relative flex flex-col gap-3">
            {SAMPLE.map((s, i) => (
              <div
                key={s.task}
                className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur"
                style={{ marginLeft: i * 20, opacity: 1 - i * 0.18 }}
              >
                <div className="flex items-center gap-2 text-xs text-white/55">
                  <span className="size-1.5 rounded-full" style={{ background: `oklch(0.7 0.16 ${s.hue})` }} />
                  {s.task}
                  <span className="ml-auto">{s.time}</span>
                </div>
                <p className="mt-1.5 text-[15px] font-medium text-white">{s.title}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="max-w-md text-[34px] leading-[1.1] font-semibold text-white">
            Every scheduled task, one quiet inbox.
          </h2>
          <p className="mt-3 max-w-md text-[15px] text-white/60">
            Your Claude tasks post their pages here. Read them on any device, without opening Claude.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <BrandMark className="size-10 lg:hidden" />
          <h1 className="mt-6 text-3xl font-semibold lg:mt-0">Welcome back</h1>
          <p className="mt-2 text-muted-foreground">Sign in to read your reports.</p>
          <LoginForm next={typeof next === "string" ? next : "/"} />
        </div>
      </section>
    </main>
  );
}

// Private, per-request data: render on demand instead of prerendering.
export const instant = false;
