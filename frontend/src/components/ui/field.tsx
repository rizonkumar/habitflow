import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const control = cn(
  "w-full rounded-md border border-border-strong bg-surface text-sm text-fg placeholder:text-fg-subtle",
  "transition-[border-color,box-shadow] duration-150",
  "hover:border-fg-subtle/60 focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent-soft focus-visible:outline-none",
  "disabled:cursor-not-allowed disabled:opacity-60",
  "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger-soft",
);

export const Input = ({ className, ...props }: ComponentProps<"input">) => (
  <input className={cn(control, "h-8 px-2.5", className)} {...props} />
);

export const Textarea = ({ className, ...props }: ComponentProps<"textarea">) => (
  <textarea className={cn(control, "min-h-20 resize-y px-2.5 py-2 leading-5", className)} {...props} />
);

type FieldProps = {
  label: ReactNode;
  htmlFor: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Put the label beside the control (settings rows). */
  inline?: boolean;
};

/** A labelled form control with its hint or error underneath. */
export const Field = ({ label, htmlFor, error, hint, children, className, inline }: FieldProps) => (
  <div
    className={cn(
      inline ? "grid gap-1.5 sm:grid-cols-[180px_1fr] sm:items-center" : "grid content-start gap-1.5",
      className,
    )}
  >
    <label htmlFor={htmlFor} className="text-xs font-medium text-fg-muted">
      {label}
    </label>
    <div className="grid gap-1">
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-fg-subtle">{hint}</p>
      )}
    </div>
  </div>
);

/** aria props that tie a control to its Field error. */
export const fieldA11y = (id: string, error?: string) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});
