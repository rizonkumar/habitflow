"use client";

import "./globals.css";

/** Last resort when the root layout itself fails: no providers, no theme, plain markup. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-bg p-6 font-sans text-fg">
        <main className="grid max-w-sm gap-4">
          <p className="font-mono text-xs text-fg-subtle">HabitFlow · 500</p>
          <h1 className="text-2xl font-semibold tracking-tight">HabitFlow couldn&apos;t start.</h1>
          <p className="text-sm leading-6 text-fg-muted">
            Something failed while loading the app. Reloading usually fixes it.
          </p>
          <button
            type="button"
            onClick={reset}
            className="h-8 w-fit rounded-md bg-primary px-3 text-sm font-medium text-primary-fg hover:opacity-90"
          >
            Reload
          </button>
        </main>
      </body>
    </html>
  );
}
