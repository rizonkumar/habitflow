"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState, type ReactNode } from "react";
import { Toaster, toast } from "sonner";
import { ApiError, errorMessage } from "@/lib/api";
import { TooltipProvider } from "@/components/ui/tooltip";

const shouldRetry = (failureCount: number, error: unknown) => {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
};

const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30_000, retry: shouldRetry, refetchOnWindowFocus: true },
      mutations: { retry: false },
    },
    queryCache: new QueryCache(),
    mutationCache: new MutationCache({
      // Every failed mutation explains itself, unless it handles its own error.
      onError: (error, _vars, _ctx, mutation) => {
        if (mutation.options.meta?.silent) return;
        toast.error(errorMessage(error));
      },
    }),
  });

export const Providers = ({ children }: { children: ReactNode }) => {
  const [client] = useState(makeQueryClient);
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={client}>
        <TooltipProvider delayDuration={400} skipDelayDuration={200}>
          {children}
          <Toaster
            position="bottom-right"
            gap={8}
            toastOptions={{
              unstyled: true,
              classNames: {
                toast:
                  "flex w-full min-w-[300px] items-center gap-3 rounded-lg border border-border bg-surface px-3.5 py-3 text-sm text-fg shadow-overlay",
                title: "font-medium",
                description: "text-fg-muted text-xs",
                actionButton: "ml-auto h-7 shrink-0 rounded-md bg-primary px-2.5 text-xs font-medium text-primary-fg",
                error: "[&_[data-icon]]:text-danger",
                success: "[&_[data-icon]]:text-success",
              },
            }}
          />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: { silent?: boolean };
  }
}
