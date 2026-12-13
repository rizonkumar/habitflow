import { cn } from "@/lib/cn";

const GLYPHS: Record<string, string> = {
  mod: "⌘",
  shift: "⇧",
  alt: "⌥",
  enter: "↵",
  esc: "Esc",
};

/** Keyboard hint chips: `<Kbd keys={["mod", "K"]} />`. */
export const Kbd = ({ keys, className }: { keys: string[]; className?: string }) => (
  <span className={cn("inline-flex items-center gap-0.5", className)}>
    {keys.map((key) => (
      <kbd
        key={key}
        className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-sm border border-border bg-surface-2 px-1 font-mono text-2xs leading-none text-fg-muted"
      >
        {GLYPHS[key] ?? key}
      </kbd>
    ))}
  </span>
);
