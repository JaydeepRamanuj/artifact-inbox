"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { removeReport, toggleRead } from "@/app/actions";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function ReportMenu({
  id,
  artifactUrl,
  back,
  trigger,
}: {
  id: string;
  artifactUrl: string | null;
  back: string;
  trigger: React.ReactNode;
}) {
  const router = useRouter();
  const [, start] = useTransition();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-10 rounded-lg text-muted-foreground")}
        aria-label="More actions"
      >
        {trigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuItem
          onClick={() =>
            start(async () => {
              await toggleRead(id, false);
              router.push(back);
            })
          }
        >
          Mark as unread
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => window.open(`/r/${id}`, "_blank", "noopener")}>
          Open full page
        </DropdownMenuItem>
        {artifactUrl && (
          <DropdownMenuItem onClick={() => window.open(artifactUrl, "_blank", "noopener,noreferrer")}>
            Open original on claude.ai
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            if (confirm("Delete this report? This cannot be undone.")) start(() => removeReport(id));
          }}
        >
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
