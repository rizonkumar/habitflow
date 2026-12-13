"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { useCreateTodo } from "@/features/todos/api";
import { TodoForm } from "@/features/todos/todo-form";
import { useUi } from "./ui-store";

/** "New task" from anywhere: the C key, the sidebar, or the command palette. */
export const QuickAddDialog = () => {
  const open = useUi((state) => state.quickAddOpen);
  const setOpen = useUi((state) => state.setQuickAddOpen);
  const create = useCreateTodo();

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      title="New task"
      footer={
        <>
          <span className="mr-auto hidden items-center gap-1.5 text-xs text-fg-subtle sm:flex">
            <Kbd keys={["mod", "enter"]} /> to save
          </span>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form="quick-add" loading={create.isPending}>
            Create task
          </Button>
        </>
      }
    >
      {open && (
        <TodoForm
          id="quick-add"
          autoFocus
          onSubmit={(input) =>
            create.mutate(input, {
              onSuccess: ({ todo }) => {
                setOpen(false);
                toast.success("Task created", { description: todo.title });
              },
            })
          }
        />
      )}
    </Dialog>
  );
};
