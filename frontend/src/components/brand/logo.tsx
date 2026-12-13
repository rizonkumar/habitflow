import { cn } from "@/lib/cn";

/**
 * The HabitFlow mark: three day-ticks climbing a step at a time, the
 * newest in ember. It is the tick grid reduced to a single streak.
 */
export const LogoMark = ({ size = 24, className }: { size?: number; className?: string }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden className={cn("shrink-0", className)}>
    <rect width="32" height="32" rx="8" className="fill-primary" />
    <rect x="6" y="19" width="7" height="7" rx="1.75" className="fill-primary-fg" opacity="0.38" />
    <rect x="12.5" y="12.5" width="7" height="7" rx="1.75" className="fill-primary-fg" opacity="0.7" />
    <rect x="19" y="6" width="7" height="7" rx="1.75" fill="oklch(0.7 0.18 45)" />
  </svg>
);

export const Logo = ({ className, size = 22 }: { className?: string; size?: number }) => (
  <span className={cn("inline-flex items-center gap-2", className)}>
    <LogoMark size={size} />
    <span className="text-[15px] font-semibold tracking-[-0.02em]">HabitFlow</span>
  </span>
);
