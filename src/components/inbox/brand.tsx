import { cn } from "@/lib/utils";

/** Three stacked pages: the app's mark. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7 shrink-0", className)} aria-hidden>
      <rect width="32" height="32" rx="9" fill="oklch(0.52 0.21 266)" />
      <rect x="9" y="7" width="14" height="4" rx="1.6" fill="#fff" opacity=".35" />
      <rect x="7.5" y="10.5" width="17" height="4" rx="1.6" fill="#fff" opacity=".6" />
      <rect x="6" y="14" width="20" height="12" rx="2.4" fill="#fff" />
      <rect x="9" y="17.5" width="9" height="1.8" rx=".9" fill="oklch(0.52 0.21 266)" />
      <rect x="9" y="21" width="13" height="1.8" rx=".9" fill="oklch(0.52 0.21 266)" opacity=".45" />
    </svg>
  );
}
