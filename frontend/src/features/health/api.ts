"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { HealthLog, HealthLogType } from "@/lib/types";

export const healthKeys = {
  all: ["health"] as const,
  list: (filters: { from?: string; type?: HealthLogType }) => ["health", filters] as const,
};

export const useHealthLogs = (filters: { from?: string; type?: HealthLogType } = {}) =>
  useQuery({
    queryKey: healthKeys.list(filters),
    queryFn: ({ signal }) => api<{ logs: HealthLog[] }>("/health", { query: filters, signal }),
    select: (data) => data.logs,
  });

/** The body of a new log: its type plus that type's fields. */
export type HealthLogInput = { type: HealthLogType; date?: string } & Record<string, unknown>;

const useInvalidateHealth = () => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    void queryClient.invalidateQueries({ queryKey: ["insights"] });
  };
};

export const useCreateHealthLog = () => {
  const invalidate = useInvalidateHealth();
  return useMutation({
    mutationKey: ["health", "save"],
    mutationFn: (input: HealthLogInput) => api<{ log: HealthLog }>("/health", { method: "POST", body: input }),
    onSettled: invalidate,
  });
};

export const useUpdateHealthLog = () => {
  const invalidate = useInvalidateHealth();
  return useMutation({
    mutationKey: ["health", "save"],
    mutationFn: ({ id, ...input }: { id: string } & Record<string, unknown>) =>
      api<{ log: HealthLog }>(`/health/${id}`, { method: "PATCH", body: input }),
    onSettled: invalidate,
  });
};

export const useDeleteHealthLog = () => {
  const invalidate = useInvalidateHealth();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/health/${id}`, { method: "DELETE" }),
    onSettled: invalidate,
  });
};
