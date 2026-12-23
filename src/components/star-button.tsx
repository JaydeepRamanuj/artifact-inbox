"use client";

import { useOptimistic, useTransition } from "react";
import { Star } from "lucide-react";
import { toggleStar } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function StarButton({ id, starred, size = "md" }: { id: string; starred: boolean; size?: "sm" | "md" }) {
  const [on, setOn] = useOptimistic(starred);
  const [, start] = useTransition();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={on ? "Unstar" : "Star"}
      aria-pressed={on}
      title={on ? "Unstar" : "Star"}
      className={cn("shrink-0 rounded-lg", size === "sm" ? "size-9" : "size-10")}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        start(async () => {
          setOn(!on);
          await toggleStar(id, !on);
        });
      }}
    >
      <Star
        className={cn(
          size === "sm" ? "size-4" : "size-[18px]",
          on ? "fill-amber-400 text-amber-500" : "text-muted-foreground",
        )}
      />
    </Button>
  );
}
