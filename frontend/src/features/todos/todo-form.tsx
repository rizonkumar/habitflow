"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import type { ReactNode } from "react";
import type { Todo } from "@/lib/types";
import { DatePicker } from "@/components/ui/date-picker";
import { Field, Input, Textarea, fieldA11y } from "@/components/ui/field";
import { PRIORITY_OPTIONS } from "@/components/ui/priority";
import { Select } from "@/components/ui/select";
import { useProjects } from "@/features/projects/api";
import {
  NO_PROJECT,
  RECURRENCE_OPTIONS,
  choiceFromRecurrence,
  todoFormSchema,
  toTodoInput,
  type TodoFormValues,
} from "./schema";

type TodoFormProps = {
  id: string;
  todo?: Todo;
  defaults?: Partial<TodoFormValues>;
  onSubmit: (input: ReturnType<typeof toTodoInput>) => void;
  /** Render-prop for the submit row, so dialogs and sheets place it themselves. */
  children?: (state: { isDirty: boolean }) => ReactNode;
  autoFocus?: boolean;
};

const valuesFrom = (todo?: Todo, defaults?: Partial<TodoFormValues>): TodoFormValues => ({
  title: todo?.title ?? "",
  description: todo?.description ?? "",
  dueDate: todo?.dueDate ?? null,
  priority: todo?.priority ?? "medium",
  projectId: todo?.projectId ?? NO_PROJECT,
  repeat: choiceFromRecurrence(todo?.recurrence ?? null),
  tags: todo?.tags.join(", ") ?? "",
  ...defaults,
});

/** Create or edit a todo. Validation runs on submit, then on every change. */
export const TodoForm = ({ id, todo, defaults, onSubmit, children, autoFocus }: TodoFormProps) => {
  const { data: projects = [] } = useProjects();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<TodoFormValues>({
    resolver: zodResolver(todoFormSchema),
    defaultValues: valuesFrom(todo, defaults),
  });

  return (
    <form id={id} noValidate onSubmit={handleSubmit((values) => onSubmit(toTodoInput(values)))} className="grid gap-4">
      <Field label="Title" htmlFor={`${id}-title`} error={errors.title?.message}>
        <Input
          {...fieldA11y(`${id}-title`, errors.title?.message)}
          {...register("title")}
          autoFocus={autoFocus}
          autoComplete="off"
          placeholder="What needs doing?"
        />
      </Field>
      <Field label="Notes" htmlFor={`${id}-description`}>
        <Textarea
          id={`${id}-description`}
          {...register("description")}
          placeholder="Add details, links, context…"
          rows={3}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Due" htmlFor={`${id}-due`}>
          <Controller
            control={control}
            name="dueDate"
            render={({ field }) => (
              <DatePicker id={`${id}-due`} value={field.value} onChange={field.onChange} className="w-full" />
            )}
          />
        </Field>
        <Field label="Priority" htmlFor={`${id}-priority`}>
          <Controller
            control={control}
            name="priority"
            render={({ field }) => (
              <Select
                id={`${id}-priority`}
                value={field.value}
                onValueChange={field.onChange}
                options={PRIORITY_OPTIONS}
              />
            )}
          />
        </Field>
        <Field label="Repeats" htmlFor={`${id}-repeat`}>
          <Controller
            control={control}
            name="repeat"
            render={({ field }) => (
              <Select
                id={`${id}-repeat`}
                value={field.value}
                onValueChange={field.onChange}
                options={RECURRENCE_OPTIONS.map((option) => ({ ...option }))}
              />
            )}
          />
        </Field>
        <Field label="Project" htmlFor={`${id}-project`}>
          <Controller
            control={control}
            name="projectId"
            render={({ field }) => (
              <Select
                id={`${id}-project`}
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: NO_PROJECT, label: "No project" },
                  ...projects.map((project) => ({
                    value: project.id,
                    label: project.name,
                    prefix: <span className="font-mono text-2xs text-fg-subtle">{project.key}</span>,
                  })),
                ]}
              />
            )}
          />
        </Field>
      </div>
      <Field label="Tags" htmlFor={`${id}-tags`} hint="Separate with commas" error={errors.tags?.message}>
        <Input id={`${id}-tags`} {...register("tags")} placeholder="writing, admin" autoComplete="off" />
      </Field>
      {children?.({ isDirty })}
    </form>
  );
};
