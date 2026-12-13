"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, downloadFile } from "@/lib/api";
import { dayKey, utcOffsetMinutes } from "@/lib/dates";
import type { ExportKind, HeatmapDay, Streak } from "@/lib/types";

export const useStreak = () =>
  useQuery({
    queryKey: ["insights", "streak"],
    queryFn: ({ signal }) => api<{ streak: Streak }>("/insights/streak", { signal }),
    select: (data) => data.streak,
  });

export const useHeatmap = (days = 182) => {
  const today = dayKey();
  return useQuery({
    queryKey: ["insights", "heatmap", days, today],
    queryFn: ({ signal }) =>
      api<{ days: HeatmapDay[] }>("/insights/heatmap", {
        query: { days, today, offset: utcOffsetMinutes() },
        signal,
      }),
    select: (data) => data.days,
  });
};

export const useExport = () =>
  useMutation({
    mutationFn: (kind: ExportKind) => downloadFile(`/export/${kind}`, `habitflow-${kind}.csv`),
    onSuccess: (_data, kind) => toast.success(`Exported ${kind} as CSV`),
  });
