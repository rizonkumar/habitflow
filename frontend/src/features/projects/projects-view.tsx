"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { formatRelative } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PageContainer, PageHeader } from "@/components/ui/page";
import { ProgressRing } from "@/components/ui/progress";
import { Skeleton, LoadingRegion } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useSession } from "@/features/auth/session-store";
import { useProjects } from "./api";
import { PROJECT_TYPES, ProjectDialog } from "./project-dialog";

export const ProjectsView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const userId = useSession((state) => state.user?.id);
  const projects = useProjects();
  const [creating, setCreating] = useState(params.get("new") === "1");

  return (
    <PageContainer>
      <PageHeader
        title="Projects"
        description="Shared boards with roles: admins manage, editors move work, viewers follow along."
        actions={
          <Button variant="primary" icon="add" onClick={() => setCreating(true)}>
            New project
          </Button>
        }
      />
      <div className="mt-6 overflow-hidden rounded-lg border border-border bg-surface">
        <div className="hidden grid-cols-[minmax(0,1fr)_120px_110px_120px] gap-4 border-b border-border bg-surface-2 px-4 py-2 text-2xs font-medium tracking-wide text-fg-subtle uppercase md:grid">
          <span>Project</span>
          <span>Your role</span>
          <span className="text-right">Progress</span>
          <span className="text-right">Updated</span>
        </div>
        {projects.isPending ? (
          <LoadingRegion label="Loading projects">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 border-b border-border px-4 py-4 last:border-0">
                <Skeleton className="h-6 w-12" />
                <div className="grid flex-1 gap-1.5">
                  <Skeleton className="h-3.5 w-48" />
                  <Skeleton className="h-3 w-72" />
                </div>
              </div>
            ))}
          </LoadingRegion>
        ) : projects.isError ? (
          <ErrorState error={projects.error} onRetry={() => projects.refetch()} retrying={projects.isFetching} />
        ) : projects.data.length === 0 ? (
          <EmptyState
            icon="board"
            title="No projects yet"
            description="Create one for anything with more than a few steps, then invite people to it."
            action={
              <Button variant="primary" icon="add" onClick={() => setCreating(true)}>
                New project
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {projects.data.map((project) => {
              const role = project.members.find((m) => m.userId === userId)?.role ?? "viewer";
              const percent = project.taskCount ? Math.round(((project.doneCount ?? 0) / project.taskCount) * 100) : 0;
              return (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.id}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3.5 transition-colors hover:bg-surface-2/60 md:grid-cols-[minmax(0,1fr)_120px_110px_120px]"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-7 min-w-12 items-center justify-center rounded-md border border-border bg-surface-2 px-1.5 font-mono text-2xs font-medium text-fg-muted">
                        {project.key}
                      </span>
                      <span className="grid min-w-0">
                        <span className="flex items-center gap-2 truncate text-sm font-medium">
                          {project.name}
                          <Badge tone="outline" className="hidden sm:inline-flex">
                            {PROJECT_TYPES.find((t) => t.value === project.type)?.label}
                          </Badge>
                        </span>
                        <span className="truncate text-xs text-fg-muted">
                          {project.description || "No description"} · {project.members.length}{" "}
                          {project.members.length === 1 ? "member" : "members"}
                        </span>
                      </span>
                    </span>
                    <span className="hidden text-sm text-fg-muted capitalize md:block">{role}</span>
                    <span className="flex items-center justify-end gap-2 text-xs text-fg-muted tabular-nums">
                      {project.doneCount}/{project.taskCount}
                      <ProgressRing value={percent} max={100} size={20} stroke={3} label={`${percent}% done`} />
                    </span>
                    <span className="hidden text-right text-xs text-fg-subtle md:block">
                      {formatRelative(project.updatedAt)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <ProjectDialog
        open={creating}
        onOpenChange={(open) => {
          setCreating(open);
          if (!open && params.get("new")) router.replace(pathname);
        }}
      />
      <p className="mt-3 flex items-center gap-1.5 text-xs text-fg-subtle">
        <Icon name="users" size={13} /> Invite teammates from a project&apos;s settings.
      </p>
    </PageContainer>
  );
};
