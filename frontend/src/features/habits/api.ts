"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { dayKey } from "@/lib/dates";
import type { Habit, HabitColor, HabitIcon } from "@/lib/types";

export const habitKeys = { all: ["habits"] as const, list: (today: string) => ["habits", today] as const };

export const useHabits = () => {
  const today = dayKey();
  return useQuery({
    queryKey: habitKeys.list(today),
    queryFn: ({ signal }) => api<{ habits: Habit[] }>("/habits", { query: { today }, signal }),
    select: (data) => data.habits,
  });
};

export type HabitInput = {
  name: string;
  description?: string;
  color?: HabitColor;
  icon?: HabitIcon;
  frequency?: "daily" | "weekly";
  targetPerWeek?: number;
};

const useInvalidateHabits = () => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: habitKeys.all });
    void queryClient.invalidateQueries({ queryKey: ["insights"] });
  };
};

export const useCreateHabit = () => {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: (input: HabitInput) => api<{ habit: Habit }>("/habits", { method: "POST", body: input }),
    onSettled: invalidate,
  });
};

export const useUpdateHabit = () => {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: ({ id, ...input }: Partial<HabitInput> & { id: string; archived?: boolean }) =>
      api<{ habit: Habit }>(`/habits/${id}`, { method: "PATCH", body: input }),
    onSettled: invalidate,
  });
};

export const useDeleteHabit = () => {
  const invalidate = useInvalidateHabits();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/habits/${id}`, { method: "DELETE" }),
    onSettled: invalidate,
  });
};

/** Check a day in or out. The tick flips instantly; the streak follows from the server. */
export const useCheckIn = () => {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateHabits();
  const today = dayKey();
  const key = habitKeys.list(today);
  return useMutation({
    mutationFn: ({ id, day, done }: { id: string; day: string; done: boolean }) =>
      api<{ habit: Habit }>(`/habits/${id}/check-ins`, { method: "PUT", body: { day, done, today } }),
    onMutate: async ({ id, day, done }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<{ habits: Habit[] }>(key);
      queryClient.setQueryData<{ habits: Habit[] }>(key, (data) =>
        data
          ? {
              habits: data.habits.map((habit) =>
                habit.id === id
                  ? {
                      ...habit,
                      doneDays: done
                        ? [...new Set([...habit.doneDays, day])].sort()
                        : habit.doneDays.filter((d) => d !== day),
                    }
                  : habit,
              ),
            }
          : data,
      );
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: ({ habit }) => {
      queryClient.setQueryData<{ habits: Habit[] }>(key, (data) =>
        data ? { habits: data.habits.map((h) => (h.id === habit.id ? habit : h)) } : data,
      );
    },
    onSettled: invalidate,
  });
};
