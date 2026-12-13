"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { FocusSession } from "@/lib/types";

export const focusKeys = { all: ["focus"] as const, list: (from: string) => ["focus", from] as const };

export const useFocusSessions = (from: string) =>
  useQuery({
    queryKey: focusKeys.list(from),
    queryFn: ({ signal }) => api<{ sessions: FocusSession[] }>("/focus", { query: { from }, signal }),
    select: (data) => data.sessions,
  });

export type FocusSessionInput = {
  todoId?: string | null;
  label?: string;
  startedAt: string;
  endedAt: string;
  plannedMinutes: number;
  focusedMinutes: number;
  completed: boolean;
};

export const useLogFocusSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: FocusSessionInput) => api<{ session: FocusSession }>("/focus", { method: "POST", body: input }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: focusKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["insights"] });
    },
  });
};

export const useDeleteFocusSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/focus/${id}`, { method: "DELETE" }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: focusKeys.all }),
  });
};
