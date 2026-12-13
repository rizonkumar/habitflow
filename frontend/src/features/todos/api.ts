"use client";

import { useMutation, useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Priority, Recurrence, Todo } from "@/lib/types";

export type TodoFilters = {
  status?: "todo" | "completed";
  projectId?: string;
  from?: string;
  to?: string;
  search?: string;
};

export const todoKeys = {
  all: ["todos"] as const,
  list: (filters: TodoFilters = {}) => ["todos", "list", filters] as const,
};

export const useTodos = (filters: TodoFilters = {}) =>
  useQuery({
    queryKey: todoKeys.list(filters),
    queryFn: ({ signal }) => api<{ todos: Todo[] }>("/todos", { query: filters, signal }),
    select: (data) => data.todos,
  });

export type TodoInput = {
  title: string;
  description?: string;
  projectId?: string | null;
  dueDate?: string | null;
  priority?: Priority;
  tags?: string[];
  recurrence?: Recurrence | null;
};

type TodoLists = [QueryKey, { todos: Todo[] } | undefined][];

/** Apply a change to every cached todo list at once, returning the snapshot. */
const patchLists = async (queryClient: ReturnType<typeof useQueryClient>, patch: (todos: Todo[]) => Todo[]) => {
  await queryClient.cancelQueries({ queryKey: todoKeys.all });
  const snapshot = queryClient.getQueriesData<{ todos: Todo[] }>({ queryKey: todoKeys.all });
  queryClient.setQueriesData<{ todos: Todo[] }>({ queryKey: todoKeys.all }, (data) =>
    data ? { todos: patch(data.todos) } : data,
  );
  return snapshot;
};

const restore = (queryClient: ReturnType<typeof useQueryClient>, snapshot?: TodoLists) =>
  snapshot?.forEach(([key, data]) => queryClient.setQueryData(key, data));

export const useCreateTodo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TodoInput) => api<{ todo: Todo }>("/todos", { method: "POST", body: input }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  });
};

export const useUpdateTodo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: Partial<TodoInput> & { id: string }) =>
      api<{ todo: Todo }>(`/todos/${id}`, { method: "PATCH", body: input }),
    onMutate: async ({ id, ...input }) => ({
      snapshot: await patchLists(queryClient, (todos) =>
        todos.map((todo) => (todo.id === id ? ({ ...todo, ...input } as Todo) : todo)),
      ),
    }),
    onError: (_error, _input, context) => restore(queryClient, context?.snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  });
};

/** Tick a todo on or off, instantly. Recurring todos announce their next date. */
export const useToggleTodo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) =>
      api<{ todo: Todo; next: Todo | null }>(`/todos/${id}/toggle`, {
        method: "POST",
        body: { status: done ? "completed" : "todo" },
      }),
    onMutate: async ({ id, done }) => ({
      snapshot: await patchLists(queryClient, (todos) =>
        todos.map((todo) =>
          todo.id === id
            ? { ...todo, status: done ? "completed" : "todo", completedAt: done ? new Date().toISOString() : null }
            : todo,
        ),
      ),
    }),
    onError: (_error, _input, context) => restore(queryClient, context?.snapshot),
    onSuccess: ({ next }) => {
      if (next?.dueDate) {
        toast.success("Next one scheduled", {
          description: `“${next.title}” is due ${new Date(next.dueDate).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}.`,
        });
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: todoKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["insights"] });
    },
  });
};

export const useDeleteTodo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/todos/${id}`, { method: "DELETE" }),
    onMutate: async (id) => ({
      snapshot: await patchLists(queryClient, (todos) => todos.filter((todo) => todo.id !== id)),
    }),
    onError: (_error, _id, context) => restore(queryClient, context?.snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  });
};
