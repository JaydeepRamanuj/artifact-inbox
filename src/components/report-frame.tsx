"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { markRead } from "@/app/actions";
import { Skeleton } from "@/components/ui/skeleton";

const themeNow = () =>
  typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light";

/** Shows a stored report in a sandboxed iframe that grows to fit its content. */
export function ReportFrame({ id, title, unread }: { id: string; title: string; unread: boolean }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [theme] = useState(themeNow);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return;
      const h = Number(e.data?.inboxHeight);
      if (h > 0) {
        setHeight(Math.min(h, 200_000));
        setReady(true);
      }
    };
    addEventListener("message", onMsg);
    // Follow the app's theme while the report is open.
    const mo = new MutationObserver(() =>
      ref.current?.contentWindow?.postMessage({ inboxTheme: themeNow() }, "*"),
    );
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      removeEventListener("message", onMsg);
      mo.disconnect();
    };
  }, []);

  useEffect(() => {
    if (unread) void markRead(id);
  }, [id, unread]);

  return (
    <div className="relative">
      {!ready && <FrameSkeleton />}
      <iframe
        ref={ref}
        title={title}
        src={`/r/${id}?theme=${theme}`}
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals"
        referrerPolicy="no-referrer"
        onLoad={() => setTimeout(() => setReady(true), 150)}
        className="block w-full border-0 bg-card transition-opacity duration-200"
        style={{ height: height ?? "70dvh", opacity: ready ? 1 : 0 }}
      />
    </div>
  );
}

export function FrameSkeleton() {
  return (
    <div className="absolute inset-0 z-10 flex flex-col gap-4 bg-card p-6 sm:p-8" role="status" aria-label="Loading report">
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-5 w-2/5" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="mt-4 h-5 w-1/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-10/12" />
      <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading report…
      </div>
    </div>
  );
}
