"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import type { Project, ProjectType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Textarea, fieldA11y } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { useCreateProject, useUpdateProject } from "./api";

export const PROJECT_TYPES: { value: ProjectType; label: string }[] = [
  { value: "jira", label: "Board" },
  { value: "todo", label: "Personal" },
  { value: "health", label: "Health" },
  { value: "mixed", label: "Mixed" },
];

const schema = z.object({
  name: z.string().trim().min(1, "Name the project").max(80),
  key: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^([A-Z0-9]{2,5})?$/, "2 to 5 letters or digits"),
  description: z.string().max(1000),
  type: z.enum(["todo", "jira", "health", "mixed"]),
});
type Values = z.infer<typeof schema>;

const suggestKey = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const key = words.length > 1 ? words.map((w) => w[0]).join("") : (words[0] ?? "").slice(0, 3);
  return key
    .replace(/[^a-z0-9]/gi, "")
    .toUpperCase()
    .slice(0, 4);
};

type ProjectDialogProps = { open: boolean; onOpenChange: (open: boolean) => void; project?: Project };

export const ProjectDialog = ({ open, onOpenChange, project }: ProjectDialogProps) => {
  const router = useRouter();
  const create = useCreateProject();
  const update = useUpdateProject(project?.id ?? "");
  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, dirtyFields },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    values: {
      name: project?.name ?? "",
      key: project?.key ?? "",
      description: project?.description ?? "",
      type: project?.type ?? "jira",
    },
  });

  const onSubmit = (values: Values) => {
    const input = { ...values, key: values.key || undefined };
    if (project) {
      update.mutate(input, {
        onSuccess: () => {
          toast.success("Project updated");
          onOpenChange(false);
        },
      });
    } else {
      create.mutate(input, {
        onSuccess: ({ project: created }) => {
          onOpenChange(false);
          toast.success("Project created", { description: created.name });
          router.push(`/projects/${created.id}`);
        },
      });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={project ? "Edit project" : "New project"}
      description={project ? undefined : "A project gets its own board with Backlog, In progress, In review and Done."}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="project-form" variant="primary" loading={create.isPending || update.isPending}>
            {project ? "Save" : "Create project"}
          </Button>
        </>
      }
    >
      <form id="project-form" noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
          <Field label="Name" htmlFor="project-name" error={errors.name?.message}>
            <Input
              {...fieldA11y("project-name", errors.name?.message)}
              {...register("name", {
                onChange: (event) => {
                  if (!project && !dirtyFields.key) setValue("key", suggestKey(event.target.value));
                },
              })}
              autoFocus
              autoComplete="off"
              placeholder="Website relaunch"
            />
          </Field>
          <Field label="Key" htmlFor="project-key" error={errors.key?.message}>
            <Input
              {...fieldA11y("project-key", errors.key?.message)}
              {...register("key", { onBlur: () => setValue("key", getValues("key").toUpperCase()) })}
              className="font-mono uppercase"
              maxLength={5}
              autoComplete="off"
              placeholder="WEB"
            />
          </Field>
        </div>
        <Field label="Description" htmlFor="project-description">
          <Textarea
            id="project-description"
            {...register("description")}
            rows={3}
            placeholder="What is this project for?"
          />
        </Field>
        <Field label="Type" htmlFor="project-type">
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select id="project-type" value={field.value} onValueChange={field.onChange} options={PROJECT_TYPES} />
            )}
          />
        </Field>
      </form>
    </Dialog>
  );
};
