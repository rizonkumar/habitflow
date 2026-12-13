import { cn } from "@/lib/cn";

/** A placeholder block that shimmers while content loads. */
export const Skeleton = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <div
    aria-hidden
    style={style}
    className={cn(
      "animate-shimmer rounded-md bg-[linear-gradient(90deg,var(--surface-2)_0%,var(--surface-3)_50%,var(--surface-2)_100%)] bg-[length:200%_100%]",
      className,
    )}
  />
);

/** Screen-reader announcement for a region that is loading. */
export const LoadingRegion = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div role="status" aria-live="polite" aria-busy="true">
    <span className="sr-only">{label}</span>
    {children}
  </div>
);
