"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ApiError } from "@/lib/api";
import type { ProjectRole } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, Input, fieldA11y } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { PageContainer, Panel } from "@/components/ui/page";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useSession } from "@/features/auth/session-store";
import { useBoard } from "@/features/board/api";
import { useAddMember, useDeleteProject, useMembers, useRemoveMember, useUpdateMemberRole } from "./api";
import { ProjectDialog } from "./project-dialog";

const ROLE_OPTIONS: { value: ProjectRole; label: string }[] = [
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

const ROLE_HELP: Record<ProjectRole, string> = {
  admin: "Manages members, columns and settings",
  editor: "Creates, edits and moves tasks",
  viewer: "Sees the board, can't change it",
};

const inviteSchema = z.object({
  email: z.string().trim().min(1, "Enter an email").pipe(z.email("Enter a valid email")),
  role: z.enum(["admin", "editor", "viewer"]),
});

const InviteForm = ({ projectId }: { projectId: string }) => {
  const add = useAddMember(projectId);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof inviteSchema>>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { email: "", role: "editor" },
  });
  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) =>
        add.mutate(values, {
          onSuccess: () => {
            toast.success("Member added", { description: values.email });
            reset({ email: "", role: values.role });
          },
          onError: (error) => {
            if (error instanceof ApiError && error.status < 500) setError("email", { message: error.message });
          },
        }),
      )}
      className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px_auto] sm:items-start"
    >
      <Field label="Email" htmlFor="invite-email" error={errors.email?.message}>
        <Input
          {...fieldA11y("invite-email", errors.email?.message)}
          {...register("email")}
          type="email"
          placeholder="teammate@company.com"
          autoComplete="off"
        />
      </Field>
      <Field label="Role" htmlFor="invite-role">
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <Select id="invite-role" value={field.value} onValueChange={field.onChange} options={ROLE_OPTIONS} />
          )}
        />
      </Field>
      <Button type="submit" icon="userAdd" loading={add.isPending} className="sm:mt-[22px]">
        Add
      </Button>
      <p className="text-xs text-fg-subtle sm:col-span-3">They need a HabitFlow account with this email.</p>
    </form>
  );
};

export const ProjectSettingsView = ({ projectId }: { projectId: string }) => {
  const router = useRouter();
  const userId = useSession((state) => state.user?.id);
  const board = useBoard(projectId);
  const members = useMembers(projectId);
  const updateRole = useUpdateMemberRole(projectId);
  const removeMember = useRemoveMember(projectId);
  const deleteProject = useDeleteProject();
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (board.isPending) {
    return (
      <PageContainer>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-6 h-40" />
        <Skeleton className="mt-4 h-64" />
      </PageContainer>
    );
  }
  if (board.isError) {
    return (
      <PageContainer>
        <ErrorState error={board.error} onRetry={() => board.refetch()} />
      </PageContainer>
    );
  }

  const { project, role } = board.data;
  const isAdmin = role === "admin";
  const isOwner = project.ownerId === userId;

  return (
    <PageContainer className="max-w-3xl">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-fg-muted">
        <Link href="/projects" className="hover:text-fg">
          Projects
        </Link>
        <Icon name="arrowRight" size={12} className="text-fg-subtle" />
        <Link href={`/projects/${projectId}`} className="hover:text-fg">
          {project.name}
        </Link>
        <Icon name="arrowRight" size={12} className="text-fg-subtle" />
        <span>Settings</span>
      </nav>
      <h1 className="mt-3 text-xl font-semibold tracking-tight">Project settings</h1>

      <div className="mt-6 grid gap-4">
        <Panel
          title="Details"
          actions={
            isAdmin && (
              <Button size="sm" icon="edit" onClick={() => setEditing(true)}>
                Edit
              </Button>
            )
          }
        >
          <dl className="grid gap-4 sm:grid-cols-[140px_1fr]">
            <dt className="text-xs text-fg-muted">Name</dt>
            <dd className="text-sm">{project.name}</dd>
            <dt className="text-xs text-fg-muted">Key</dt>
            <dd className="font-mono text-sm">{project.key}</dd>
            <dt className="text-xs text-fg-muted">Description</dt>
            <dd className="text-sm text-fg-muted">{project.description || "None"}</dd>
          </dl>
        </Panel>

        <Panel
          title="Members"
          actions={<span className="text-xs text-fg-muted">{members.data?.members.length ?? "–"} people</span>}
          bodyClassName="p-0"
        >
          {members.isPending ? (
            <div className="grid gap-3 p-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-9" />
              ))}
            </div>
          ) : members.isError ? (
            <ErrorState compact error={members.error} onRetry={() => members.refetch()} />
          ) : members.data.members.length === 0 ? (
            <EmptyState compact icon="users" title="No members" />
          ) : (
            <ul className="divide-y divide-border">
              {members.data.members.map((member) => {
                const self = member.userId === userId;
                return (
                  <li key={member.userId} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <Avatar name={member.name} size="md" />
                    <span className="grid min-w-0 flex-1">
                      <span className="flex items-center gap-2 truncate text-sm font-medium">
                        {member.name}
                        {self && <Badge>You</Badge>}
                        {member.userId === project.ownerId && <Badge tone="accent">Owner</Badge>}
                      </span>
                      <span className="truncate text-xs text-fg-muted">{member.email}</span>
                    </span>
                    {isAdmin ? (
                      <Select
                        aria-label={`Role for ${member.name}`}
                        size="sm"
                        className="w-28"
                        value={member.role}
                        onValueChange={(next) =>
                          updateRole.mutate(
                            { memberId: member.userId, role: next },
                            { onSuccess: () => toast.success(`${member.name} is now ${next}`) },
                          )
                        }
                        options={ROLE_OPTIONS}
                      />
                    ) : (
                      <span className="text-sm text-fg-muted capitalize" title={ROLE_HELP[member.role]}>
                        {member.role}
                      </span>
                    )}
                    {isAdmin && !self && (
                      <IconButton
                        icon="delete"
                        tone="danger"
                        size="sm"
                        label={`Remove ${member.name}`}
                        onClick={() => setRemoving({ id: member.userId, name: member.name })}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {isAdmin && (
            <div className="border-t border-border p-4">
              <InviteForm projectId={projectId} />
            </div>
          )}
        </Panel>

        <Panel title="Roles">
          <dl className="grid gap-2 text-sm sm:grid-cols-[100px_1fr]">
            {ROLE_OPTIONS.map((option) => (
              <div key={option.value} className="contents">
                <dt className="font-medium">{option.label}</dt>
                <dd className="text-fg-muted">{ROLE_HELP[option.value]}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        {isOwner && (
          <section className="rounded-lg border border-danger/30 bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="grid gap-0.5">
                <h2 className="text-sm font-medium">Delete project</h2>
                <p className="text-sm text-fg-muted">
                  Removes the board and its tasks for everyone. Todos filed under it move to your inbox.
                </p>
              </div>
              <Button variant="danger-ghost" icon="delete" onClick={() => setDeleting(true)}>
                Delete project
              </Button>
            </div>
          </section>
        )}
      </div>

      <ProjectDialog open={editing} onOpenChange={setEditing} project={project} />
      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.name}?`}
        description="They lose access to this project's board straight away. Tasks assigned to them stay on the board."
        confirmLabel="Remove member"
        pending={removeMember.isPending}
        onConfirm={() =>
          removing &&
          removeMember.mutate(removing.id, {
            onSuccess: () => {
              setRemoving(null);
              toast.success("Member removed");
            },
          })
        }
      />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete ${project.name}?`}
        description={`The board and all ${board.data.tasks.length} of its tasks will be deleted for every member. This can't be undone.`}
        confirmLabel="Delete project"
        pending={deleteProject.isPending}
        onConfirm={() =>
          deleteProject.mutate(projectId, {
            onSuccess: () => {
              toast.success("Project deleted");
              router.replace("/projects");
            },
          })
        }
      />
    </PageContainer>
  );
};
