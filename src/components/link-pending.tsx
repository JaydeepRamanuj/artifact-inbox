"use client";

import { useLinkStatus } from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Put inside a <Link>. While its navigation is pending, shows a thin bar at the
 * top of the screen and, with `spinner`, a small spinner where it is placed.
 */
export function LinkPending({ spinner, className }: { spinner?: boolean; className?: string }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <>
      <span aria-hidden className="nav-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 bg-primary" />
      {spinner && (
        <Loader2 aria-label="Opening" className={cn("size-4 animate-spin text-primary", className)} />
      )}
    </>
  );
}
