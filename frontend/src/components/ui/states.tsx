import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/api";
import { Button } from "./button";
import { Icon, type IconName } from "./icon";

type EmptyStateProps = {
  icon: IconName;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
};

/** What a view shows when there is nothing in it yet, and the way forward. */
export const EmptyState = ({ icon, title, description, action, className, compact }: EmptyStateProps) => (
  <div
    className={cn(
      "flex flex-col items-center justify-center text-center",
      compact ? "gap-2 px-4 py-8" : "gap-3 px-6 py-16",
      className,
    )}
  >
    <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface text-fg-muted">
      <Icon name={icon} size={18} />
    </div>
    <div className="grid max-w-sm gap-1">
      <p className="text-sm font-medium text-fg">{title}</p>
      {description && <p className="text-sm text-pretty text-fg-muted">{description}</p>}
    </div>
    {action && <div className="mt-1">{action}</div>}
  </div>
);

type ErrorStateProps = {
  error: unknown;
  title?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
  compact?: boolean;
};

/** A failed load: what went wrong and a retry. */
export const ErrorState = ({
  error,
  title = "Couldn't load this",
  onRetry,
  retrying,
  className,
  compact,
}: ErrorStateProps) => (
  <div
    role="alert"
    className={cn(
      "flex flex-col items-center justify-center text-center",
      compact ? "gap-2 px-4 py-8" : "gap-3 px-6 py-16",
      className,
    )}
  >
    <div className="flex size-10 items-center justify-center rounded-lg bg-danger-soft text-danger">
      <Icon name="alert" size={18} />
    </div>
    <div className="grid max-w-sm gap-1">
      <p className="text-sm font-medium text-fg">{title}</p>
      <p className="text-sm text-fg-muted">{errorMessage(error)}</p>
    </div>
    {onRetry && (
      <Button size="sm" icon="refresh" onClick={onRetry} loading={retrying}>
        Try again
      </Button>
    )}
  </div>
);
