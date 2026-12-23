"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Ctx = { on: boolean; toggle: () => void };
const FocusCtx = createContext<Ctx>({ on: false, toggle: () => {} });
export const useFocus = () => useContext(FocusCtx);

/**
 * Reading pane that can be enlarged to fill the screen. Uses the browser's
 * real full screen where it is allowed (desktop, Android) and a full-window
 * overlay elsewhere (iPhone). Esc or F leaves it; F also enters it.
 */
export function FocusRoot({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  const toggle = useCallback(() => {
    const el = ref.current;
    if (!on) {
      setOn(true);
      if (el?.requestFullscreen && document.fullscreenEnabled) el.requestFullscreen().catch(() => {});
    } else {
      setOn(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
  }, [on]);

  useEffect(() => {
    // Leaving native full screen with the browser's own Esc also leaves focus mode.
    const onFs = () => {
      if (!document.fullscreenElement) setOn(false);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable=true]")) return;
      if (e.key === "Escape" && on) setOn(false);
      if ((e.key === "f" || e.key === "F") && !e.metaKey && !e.ctrlKey && !e.altKey) toggle();
    };
    document.addEventListener("fullscreenchange", onFs);
    addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      removeEventListener("keydown", onKey);
    };
  }, [on, toggle]);

  useEffect(() => {
    if (!on) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [on]);

  return (
    <FocusCtx.Provider value={{ on, toggle }}>
      <div
        ref={ref}
        data-focus={on || undefined}
        className={cn(
          "group/focus flex min-h-0 flex-1 flex-col bg-background",
          on && "fixed inset-0 z-50",
          className,
        )}
      >
        {children}
      </div>
    </FocusCtx.Provider>
  );
}

export function FocusToggle({ className }: { className?: string }) {
  const { on, toggle } = useFocus();
  const label = on ? "Exit full screen (Esc)" : "Read full screen (F)";
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={label}
      title={label}
      aria-pressed={on}
      className={cn("size-10 rounded-lg text-muted-foreground", className)}
    >
      {on ? <Minimize2 className="size-[18px]" /> : <Maximize2 className="size-[18px]" />}
    </Button>
  );
}

/** Content shown only outside focus mode (e.g. the big title block). */
export function HideInFocus({ children }: { children: React.ReactNode }) {
  const { on } = useFocus();
  return on ? null : <>{children}</>;
}

/** Content shown only in focus mode (e.g. a compact title in the toolbar). */
export function ShowInFocus({ children }: { children: React.ReactNode }) {
  const { on } = useFocus();
  return on ? <>{children}</> : null;
}
