"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Board, BoardColumn, BoardTask, Priority } from "@/lib/types";
import { projectKeys } from "@/features/projects/api";

export const boardKeys = { board: (projectId: string) => ["board", projectId] as const };

export const useBoard = (projectId: string) =>
  useQuery({
    queryKey: boardKeys.board(projectId),
    queryFn: ({ signal }) => api<Board>(`/board/${projectId}`, { signal }),
    enabled: Boolean(projectId),
  });

export type TaskInput = {
  title: string;
  description?: string;
  statusColumnId: string;
  assigneeId?: string | null;
  priority?: Priority;
  tags?: string[];
  dueDate?: string | null;
};

/** Reorder tasks locally exactly as the server will, for an instant drag. */
export const applyMove = (tasks: BoardTask[], taskId: string, toColumnId: string, toIndex: number) => {
  const moving = tasks.find((task) => task.id === taskId);
  if (!moving) return tasks;
  const byOrder = (a: BoardTask, b: BoardTask) => a.order - b.order;
  const others = tasks.filter((task) => task.id !== taskId);
  const target = others.filter((task) => task.statusColumnId === toColumnId).sort(byOrder);
  target.splice(Math.min(toIndex, target.length), 0, { ...moving, statusColumnId: toColumnId });
  const source =
    moving.statusColumnId === toColumnId
      ? []
      : others.filter((task) => task.statusColumnId === moving.statusColumnId).sort(byOrder);
  const renumbered = new Map<string, BoardTask>();
  [...source, ...target].forEach((task) => renumbered.set(task.id, task));
  source.forEach((task, order) => renumbered.set(task.id, { ...task, order }));
  target.forEach((task, order) => renumbered.set(task.id, { ...task, order }));
  return tasks.map((task) => renumbered.get(task.id) ?? task);
};

const useBoardMutation = <TInput, TResult>(
  projectId: string,
  request: (input: TInput) => Promise<TResult>,
  optimistic?: (board: Board, input: TInput) => Board,
) => {
  const queryClient = useQueryClient();
  const key = boardKeys.board(projectId);
  return useMutation({
    mutationFn: request,
    onMutate: async (input: TInput) => {
      if (!optimistic) return { previous: undefined };
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Board>(key);
      if (previous) queryClient.setQueryData<Board>(key, optimistic(previous, input));
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: key });
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
};

export const useCreateTask = (projectId: string) =>
  useBoardMutation(projectId, (input: TaskInput) =>
    api<{ task: BoardTask }>(`/board/${projectId}/tasks`, { method: "POST", body: input }),
  );

export const useUpdateTask = (projectId: string) =>
  useBoardMutation(
    projectId,
    ({ id, ...input }: Partial<TaskInput> & { id: string }) =>
      api<{ task: BoardTask }>(`/board/tasks/${id}`, { method: "PATCH", body: input }),
    (board, { id, ...input }) => ({
      ...board,
      tasks: board.tasks.map((task) => (task.id === id ? ({ ...task, ...input } as BoardTask) : task)),
    }),
  );

export const useMoveTask = (projectId: string) =>
  useBoardMutation(
    projectId,
    ({ id, statusColumnId, order }: { id: string; statusColumnId: string; order: number }) =>
      api<{ task: BoardTask }>(`/board/tasks/${id}/move`, { method: "POST", body: { statusColumnId, order } }),
    (board, { id, statusColumnId, order }) => ({ ...board, tasks: applyMove(board.tasks, id, statusColumnId, order) }),
  );

export const useDeleteTask = (projectId: string) =>
  useBoardMutation(
    projectId,
    (id: string) => api<void>(`/board/tasks/${id}`, { method: "DELETE" }),
    (board, id) => ({ ...board, tasks: board.tasks.filter((task) => task.id !== id) }),
  );

export const useCreateColumn = (projectId: string) =>
  useBoardMutation(projectId, (input: { name: string; isDone?: boolean }) =>
    api<{ column: BoardColumn }>(`/board/${projectId}/columns`, { method: "POST", body: input }),
  );

export const useUpdateColumn = (projectId: string) =>
  useBoardMutation(
    projectId,
    ({ id, ...input }: { id: string; name?: string; isDone?: boolean }) =>
      api<{ column: BoardColumn }>(`/board/${projectId}/columns/${id}`, { method: "PATCH", body: input }),
    (board, { id, ...input }) => ({
      ...board,
      columns: board.columns.map((column) => (column.id === id ? { ...column, ...input } : column)),
    }),
  );

export const useDeleteColumn = (projectId: string) =>
  useBoardMutation(
    projectId,
    (id: string) => api<void>(`/board/${projectId}/columns/${id}`, { method: "DELETE" }),
    (board, id) => ({ ...board, columns: board.columns.filter((column) => column.id !== id) }),
  );
