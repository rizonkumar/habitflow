import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Width and gutters shared by every marketing section. */
export const CONTAINER = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";

type SectionProps = {
  id?: string;
  labelledBy: string;
  children: ReactNode;
  className?: string;
};

export const Section = ({ id, labelledBy, children, className }: SectionProps) => (
  <section
    id={id}
    aria-labelledby={labelledBy}
    className={cn("scroll-mt-16 border-b border-border py-20 sm:py-28", className)}
  >
    <div className={CONTAINER}>{children}</div>
  </section>
);

/** A section title with an optional mono marker and lead paragraph. */
export const SectionHeading = ({
  id,
  marker,
  title,
  lead,
  className,
}: {
  id: string;
  marker?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  className?: string;
}) => (
  <div className={cn("grid max-w-2xl gap-4", className)}>
    {marker && <p className="font-mono text-xs text-fg-subtle">{marker}</p>}
    <h2
      id={id}
      className="text-[28px] leading-[34px] font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[44px]"
    >
      {title}
    </h2>
    {lead && <p className="text-base leading-7 text-pretty text-fg-muted sm:text-lg sm:leading-8">{lead}</p>}
  </div>
);
