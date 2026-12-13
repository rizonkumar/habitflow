import { cn } from "@/lib/cn";

type RingProps = {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  className?: string;
  trackClassName?: string;
  label: string;
  children?: React.ReactNode;
};

/** A circular progress mark with an optional figure in the middle. */
export const ProgressRing = ({
  value,
  max,
  size = 44,
  stroke = 4,
  className = "stroke-accent",
  trackClassName = "stroke-surface-3",
  label,
  children,
}: RingProps) => {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(value, max)}
        className="-rotate-90"
      >
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className={trackClassName} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          className={cn("transition-[stroke-dashoffset] duration-500 ease-out", className)}
        />
      </svg>
      {children && <span className="absolute inset-0 flex items-center justify-center">{children}</span>}
    </span>
  );
};

/** A thin horizontal bar. */
export const ProgressBar = ({
  value,
  max,
  className,
  label,
}: {
  value: number;
  max: number;
  className?: string;
  label: string;
}) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={max}
    aria-valuenow={value}
    className="h-1 w-full overflow-hidden rounded-full bg-surface-3"
  >
    <div
      className={cn("h-full origin-left rounded-full bg-accent transition-transform duration-500 ease-out", className)}
      style={{ transform: `scaleX(${max > 0 ? Math.min(1, value / max) : 0})` }}
    />
  </div>
);
