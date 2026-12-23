"use client";

import { useOptimistic, useTransition } from "react";
import { Star } from "lucide-react";
import { toggleStar } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function StarButton({ id, starred }: { id: string; starred: boolean }) {
  const [on, setOn] = useOptimistic(starred);
  const [, start] = useTransition();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={on ? "Unstar" : "Star"}
      aria-pressed={on}
      className="size-10 shrink-0"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        start(async () => {
          setOn(!on);
          await toggleStar(id, !on);
        });
      }}
    >
      <Star className={cn("size-5", on && "fill-amber-400 text-amber-500")} />
    </Button>
  );
}
