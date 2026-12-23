"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { login } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({ next }: { next: string }) {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-8 flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          aria-invalid={!!error || undefined}
          className="h-11 rounded-xl text-base"
        />
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      </div>
      <Button type="submit" disabled={pending} className="h-11 gap-2 rounded-xl text-[15px]">
        {pending ? "Signing in…" : "Sign in"}
        {!pending && <ArrowRight className="size-4" />}
      </Button>
    </form>
  );
}
