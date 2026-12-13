import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo";

const LEVEL = ["bg-tick-0", "bg-tick-1", "bg-tick-2", "bg-tick-3", "bg-tick-4"];

/**
 * Full-page status (404, crash): a week of ticks with one square missing,
 * the code in mono, and a way back.
 */
export const StatusPage = ({
  code,
  title,
  description,
  actions,
}: {
  code: string;
  title: string;
  description: ReactNode;
  actions: ReactNode;
}) => (
  <main className="flex min-h-dvh flex-col bg-bg px-5 text-fg">
    <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center">
      <LogoMark size={22} />
    </div>
    <div className="mx-auto grid w-full max-w-md flex-1 content-center gap-6 pb-24">
      <div className="flex items-center gap-1" aria-hidden>
        {[3, 2, 4, 3, -1, 2, 3].map((level, index) =>
          level < 0 ? (
            <span key={index} className="size-4 rounded-[3px] border border-dashed border-accent" />
          ) : (
            <span key={index} className={`size-4 rounded-[3px] ${LEVEL[level]}`} />
          ),
        )}
        <span className="ml-3 font-mono text-xs text-fg-subtle">{code}</span>
      </div>
      <div className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        <div className="text-sm leading-6 text-pretty text-fg-muted">{description}</div>
      </div>
      <div className="flex flex-wrap gap-2">{actions}</div>
    </div>
  </main>
);
