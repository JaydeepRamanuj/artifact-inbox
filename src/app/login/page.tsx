import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in · Artifact Inbox" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-semibold tracking-tight">Artifact Inbox</h1>
        <p className="mt-2 text-muted-foreground">
          Every report your Claude scheduled tasks send, in one place.
        </p>
        <LoginForm next={typeof next === "string" ? next : "/"} />
      </div>
    </main>
  );
}

// Private, per-request data: render on demand instead of prerendering.
export const instant = false;
