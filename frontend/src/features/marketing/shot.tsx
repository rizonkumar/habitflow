import Image from "next/image";
import { cn } from "@/lib/cn";

export type ShotName = "dashboard" | "todos" | "board" | "focus" | "habits" | "health" | "calendar";

type ShotProps = {
  name: ShotName;
  /** Path shown in the window's address bar. */
  path: string;
  alt: string;
  className?: string;
  priority?: boolean;
};

/**
 * A real screenshot of the app in a plain window frame. Both themes ship;
 * the one matching the page's theme is shown.
 */
export const Shot = ({ name, path, alt, className, priority }: ShotProps) => (
  <figure className={cn("overflow-hidden rounded-lg border border-border bg-surface shadow-overlay", className)}>
    <div className="flex h-8 items-center gap-3 border-b border-border bg-surface-2 px-3" aria-hidden>
      <span className="flex gap-1">
        <span className="size-2 rounded-[2px] bg-tick-1" />
        <span className="size-2 rounded-[2px] bg-tick-2" />
        <span className="size-2 rounded-[2px] bg-accent" />
      </span>
      <span className="mx-auto truncate font-mono text-2xs text-fg-subtle">habitflow.app{path}</span>
      <span className="w-[32px]" />
    </div>
    <Image
      src={`/shots/${name}-light.webp`}
      alt={alt}
      width={1440}
      height={900}
      priority={priority}
      sizes="(min-width: 1280px) 1200px, 100vw"
      className="block h-auto w-full dark:hidden"
    />
    <Image
      src={`/shots/${name}-dark.webp`}
      alt={alt}
      width={1440}
      height={900}
      priority={priority}
      sizes="(min-width: 1280px) 1200px, 100vw"
      className="hidden h-auto w-full dark:block"
    />
  </figure>
);
