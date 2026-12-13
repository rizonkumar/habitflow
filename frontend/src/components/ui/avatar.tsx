import { cn } from "@/lib/cn";

const TONES = [
  "bg-[oklch(0.9_0.05_44)] text-[oklch(0.38_0.1_40)] dark:bg-[oklch(0.36_0.07_44)] dark:text-[oklch(0.9_0.06_50)]",
  "bg-[oklch(0.9_0.05_150)] text-[oklch(0.38_0.08_150)] dark:bg-[oklch(0.34_0.06_150)] dark:text-[oklch(0.9_0.06_150)]",
  "bg-[oklch(0.9_0.05_235)] text-[oklch(0.38_0.08_235)] dark:bg-[oklch(0.34_0.06_235)] dark:text-[oklch(0.9_0.05_235)]",
  "bg-[oklch(0.9_0.05_5)] text-[oklch(0.4_0.1_5)] dark:bg-[oklch(0.35_0.07_5)] dark:text-[oklch(0.9_0.05_5)]",
  "bg-[oklch(0.91_0.04_80)] text-[oklch(0.4_0.07_70)] dark:bg-[oklch(0.36_0.05_80)] dark:text-[oklch(0.9_0.05_80)]",
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const toneFor = (seed: string) => TONES[[...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0) % TONES.length];

type AvatarProps = { name: string; size?: "xs" | "sm" | "md" | "lg"; className?: string };

const sizes = { xs: "size-5 text-[9px]", sm: "size-6 text-2xs", md: "size-8 text-xs", lg: "size-11 text-sm" };

/** Initials on a tone derived from the name, stable across renders. */
export const Avatar = ({ name, size = "sm", className }: AvatarProps) => (
  <span
    title={name}
    className={cn(
      "inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none",
      sizes[size],
      toneFor(name),
      className,
    )}
  >
    {initials(name) || "?"}
  </span>
);

export const AvatarStack = ({ names, max = 4 }: { names: string[]; max?: number }) => (
  <span className="flex -space-x-1">
    {names.slice(0, max).map((name) => (
      <Avatar key={name} name={name} className="ring-[1.5px] ring-bg" />
    ))}
    {names.length > max && (
      <span className="inline-flex size-6 items-center justify-center rounded-full bg-surface-3 text-2xs font-medium text-fg-muted ring-[1.5px] ring-bg">
        +{names.length - max}
      </span>
    )}
  </span>
);
