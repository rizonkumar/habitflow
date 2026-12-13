"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import type { BoardColumn, BoardTask, ProjectMember } from "@/lib/types";
import { formatRelative } from "@/lib/dates";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import { Sheet } from "@/components/ui/dialog";
import { Field, Input, Textarea, fieldA11y } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { PRIORITY_OPTIONS } from "@/components/ui/priority";
import { Select } from "@/components/ui/select";
import { parseTags } from "@/features/todos/schema";
import { useCreateTask, useDeleteTask, useMoveTask, useUpdateTask } from "./api";

const UNASSIGNED = "none";

const schema = z.object({
  title: z.string().trim().min(1, "Give the task a title").max(200),
  description: z.string().max(5000),
  statusColumnId: z.string().min(1),
  assigneeId: z.string(),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string().nullable(),
  tags: z.string().max(200),
});
type Values = z.infer<typeof schema>;

type TaskSheetProps = {
  projectId: string;
  projectKey: string;
  /** The task to edit, or `{ columnId }` to create one in that column. */
  target: { task: BoardTask } | { columnId: string } | null;
  columns: BoardColumn[];
  members: ProjectMember[];
  readOnly: boolean;
  onClose: () => void;
};

/** Create or edit a board task beside the board. */
export const TaskSheet = ({ projectId, projectKey, target, columns, members, readOnly, onClose }: TaskSheetProps) => {
  const task = target && "task" in target ? target.task : undefined;
  const create = useCreateTask(projectId);
  const update = useUpdateTask(projectId);
  const move = useMoveTask(projectId);
  const remove = useDeleteTask(projectId);
  const [confirming, setConfirming] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    values: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      statusColumnId:
        task?.statusColumnId ?? (target && "columnId" in target ? target.columnId : (columns[0]?.id ?? "")),
      assigneeId: task?.assigneeId ?? UNASSIGNED,
      priority: task?.priority ?? "medium",
      dueDate: task?.dueDate ?? null,
      tags: task?.tags.join(", ") ?? "",
    },
  });

  const onSubmit = (values: Values) => {
    const input = {
      title: values.title.trim(),
      description: values.description.trim(),
      assigneeId: values.assigneeId === UNASSIGNED ? null : values.assigneeId,
      priority: values.priority,
      dueDate: values.dueDate,
      tags: parseTags(values.tags),
    };
    if (!task) {
      create.mutate(
        { ...input, statusColumnId: values.statusColumnId },
        {
          onSuccess: () => {
            toast.success("Task added");
            onClose();
          },
        },
      );
      return;
    }
    update.mutate(
      { id: task.id, ...input },
      {
        onSuccess: () => {
          if (values.statusColumnId !== task.statusColumnId) {
            move.mutate({ id: task.id, statusColumnId: values.statusColumnId, order: Number.MAX_SAFE_INTEGER });
          }
          toast.success("Saved");
          onClose();
        },
      },
    );
  };

  return (
    <>
      <Sheet
        open={Boolean(target)}
        onOpenChange={(open) => !open && onClose()}
        title={task ? `${projectKey} task` : "New task"}
        headerActions={
          task &&
          !readOnly && (
            <IconButton icon="delete" label="Delete task" size="sm" tone="danger" onClick={() => setConfirming(true)} />
          )
        }
        footer={
          !readOnly && (
            <Button type="submit" form="task-sheet" variant="primary" loading={create.isPending || update.isPending}>
              {task ? "Save changes" : "Add task"}
            </Button>
          )
        }
      >
        <form id="task-sheet" noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          <fieldset disabled={readOnly} className="grid gap-4">
            <Field label="Title" htmlFor="task-title" error={errors.title?.message}>
              <Input
                {...fieldA11y("task-title", errors.title?.message)}
                {...register("title")}
                autoFocus={!task}
                autoComplete="off"
              />
            </Field>
            <Field label="Description" htmlFor="task-description">
              <Textarea
                id="task-description"
                {...register("description")}
                rows={4}
                placeholder="Context, acceptance criteria, links…"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status" htmlFor="task-status">
                <Controller
                  control={control}
                  name="statusColumnId"
                  render={({ field }) => (
                    <Select
                      id="task-status"
                      disabled={readOnly}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={columns.map((c) => ({ value: c.id, label: c.name }))}
                    />
                  )}
                />
              </Field>
              <Field label="Assignee" htmlFor="task-assignee">
                <Controller
                  control={control}
                  name="assigneeId"
                  render={({ field }) => (
                    <Select
                      id="task-assignee"
                      disabled={readOnly}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={[
                        { value: UNASSIGNED, label: "Unassigned" },
                        ...members.map((m) => ({
                          value: m.userId,
                          label: m.name,
                          prefix: <Avatar name={m.name} size="xs" />,
                        })),
                      ]}
                    />
                  )}
                />
              </Field>
              <Field label="Priority" htmlFor="task-priority">
                <Controller
                  control={control}
                  name="priority"
                  render={({ field }) => (
                    <Select
                      id="task-priority"
                      disabled={readOnly}
                      value={field.value}
                      onValueChange={field.onChange}
                      options={PRIORITY_OPTIONS}
                    />
                  )}
                />
              </Field>
              <Field label="Due" htmlFor="task-due">
                <Controller
                  control={control}
                  name="dueDate"
                  render={({ field }) => (
                    <DatePicker id="task-due" value={field.value} onChange={field.onChange} className="w-full" />
                  )}
                />
              </Field>
            </div>
            <Field label="Labels" htmlFor="task-tags" hint="Separate with commas">
              <Input id="task-tags" {...register("tags")} autoComplete="off" placeholder="design, a11y" />
            </Field>
          </fieldset>
          {task && (
            <p className="text-xs text-fg-subtle">
              Created {formatRelative(task.createdAt)} · updated {formatRelative(task.updatedAt)}
              {readOnly && " · You have view-only access"}
            </p>
          )}
        </form>
      </Sheet>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete this task?"
        description={<>“{task?.title}” will be removed from the board for everyone.</>}
        confirmLabel="Delete task"
        pending={remove.isPending}
        onConfirm={() =>
          task &&
          remove.mutate(task.id, {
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
