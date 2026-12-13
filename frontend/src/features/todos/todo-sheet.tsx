"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { Todo } from "@/lib/types";
import { formatRelative } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Sheet } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { useDeleteTodo, useUpdateTodo } from "./api";
import { TodoForm } from "./todo-form";

type TodoSheetProps = { todo: Todo | null; onClose: () => void };

/** Edit a task beside the list. Saves on submit; delete asks first. */
export const TodoSheet = ({ todo, onClose }: TodoSheetProps) => {
  const update = useUpdateTodo();
  const remove = useDeleteTodo();
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <Sheet
        open={Boolean(todo)}
        onOpenChange={(open) => !open && onClose()}
        title={todo?.status === "completed" ? "Completed task" : "Task"}
        headerActions={
          todo && (
            <>
              <Link href={`/focus?task=${todo.id}`} className="contents">
                <IconButton icon="focus" label="Focus on this task" size="sm" />
              </Link>
              <IconButton
                icon="delete"
                label="Delete task"
                size="sm"
                tone="danger"
                onClick={() => setConfirming(true)}
              />
            </>
          )
        }
        footer={
          <Button type="submit" form="todo-sheet" variant="primary" loading={update.isPending}>
            Save changes
          </Button>
        }
      >
        {todo && (
          <div className="grid gap-6">
            <TodoForm
              key={todo.id}
              id="todo-sheet"
              todo={todo}
              onSubmit={(input) =>
                update.mutate(
                  { id: todo.id, ...input },
                  {
                    onSuccess: () => {
                      toast.success("Saved");
                      onClose();
                    },
                  },
                )
              }
            />
            <p className="text-xs text-fg-subtle">
              Created {formatRelative(todo.createdAt)}
              {todo.completedAt && ` · completed ${formatRelative(todo.completedAt)}`}
            </p>
          </div>
        )}
      </Sheet>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete this task?"
        description={<>“{todo?.title}” will be deleted. This can&apos;t be undone.</>}
        confirmLabel="Delete task"
        pending={remove.isPending}
        onConfirm={() =>
          todo &&
          remove.mutate(todo.id, {
            onSuccess: () => {
              setConfirming(false);
              onClose();
              toast.success("Task deleted");
            },
          })
        }
      />
    </>
  );
};
