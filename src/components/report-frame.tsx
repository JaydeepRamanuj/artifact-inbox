"use client";

import { useEffect, useRef, useState } from "react";
import { markRead } from "@/app/actions";

/** Shows a stored report in a sandboxed iframe that grows to fit its content. */
export function ReportFrame({ id, title, unread }: { id: string; title: string; unread: boolean }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [theme] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light",
  );

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return;
      const h = Number(e.data?.inboxHeight);
      if (h > 0) setHeight(Math.min(h, 200_000));
    };
    addEventListener("message", onMsg);
    return () => removeEventListener("message", onMsg);
  }, []);

  useEffect(() => {
    if (unread) void markRead(id);
  }, [id, unread]);

  return (
    <iframe
      ref={ref}
      title={title}
      src={`/r/${id}?theme=${theme}`}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals"
      referrerPolicy="no-referrer"
      className="block w-full border-0 bg-transparent"
      style={{ height: height ?? "calc(100dvh - 120px)", colorScheme: "normal" }}
    />
  );
}
