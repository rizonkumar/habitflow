import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type PageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

/** The title row of a view: what it is, and its one or two main actions. */
export const PageHeader = ({ title, description, actions, className }: PageHeaderProps) => (
  <div className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-3", className)}>
    <div className="grid min-w-0 gap-1">
      <h1 className="text-xl font-semibold tracking-tight text-balance">{title}</h1>
      {description && <p className="text-sm text-pretty text-fg-muted">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

/** A bordered surface for a group of related content. */
export const Panel = ({
  title,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) => (
  <section className={cn("rounded-lg border border-border bg-surface", className)}>
    {(title || actions) && (
      <header className="flex h-11 items-center justify-between gap-3 border-b border-border px-4">
        {typeof title === "string" ? <h2 className="text-sm font-medium">{title}</h2> : title}
        {actions}
      </header>
    )}
    <div className={cn("p-4", bodyClassName)}>{children}</div>
  </section>
);

/** Content width and padding shared by every app view. */
export const PageContainer = ({
  children,
  className,
  wide,
}: {
  children: ReactNode;
  className?: string;
  wide?: boolean;
}) => (
  <div
    className={cn("mx-auto w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8", wide ? "max-w-[1400px]" : "max-w-5xl", className)}
  >
    {children}
  </div>
);

type StatProps = { label: string; value: ReactNode; detail?: ReactNode; className?: string };

/** One figure with its label; figures are tabular so columns line up. */
export const Stat = ({ label, value, detail, className }: StatProps) => (
  <div className={cn("grid gap-1", className)}>
    <dt className="text-xs text-fg-muted">{label}</dt>
    <dd className="text-2xl font-semibold tracking-tight tabular-nums">{value}</dd>
    {detail && <dd className="text-xs text-fg-subtle">{detail}</dd>}
  </div>
);
