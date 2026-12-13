"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Project, ProjectMember, ProjectRole, ProjectType } from "@/lib/types";

export const projectKeys = {
  all: ["projects"] as const,
  list: () => ["projects", "list"] as const,
  members: (projectId: string) => ["projects", projectId, "members"] as const,
};

export const useProjects = () =>
  useQuery({
    queryKey: projectKeys.list(),
    queryFn: ({ signal }) => api<{ projects: Project[] }>("/projects", { signal }),
    select: (data) => data.projects,
  });

export type ProjectInput = { name: string; description?: string; type?: ProjectType; key?: string };

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectInput) => api<{ project: Project }>("/projects", { method: "POST", body: input }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: projectKeys.all }),
  });
};

export const useUpdateProject = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<ProjectInput>) =>
      api<{ project: Project }>(`/projects/${projectId}`, { method: "PATCH", body: input }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["board", projectId] });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => api<void>(`/projects/${projectId}`, { method: "DELETE" }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
};

export const useMembers = (projectId: string) =>
  useQuery({
    queryKey: projectKeys.members(projectId),
    queryFn: ({ signal }) =>
      api<{ role: ProjectRole; members: ProjectMember[] }>(`/projects/${projectId}/members`, { signal }),
    enabled: Boolean(projectId),
  });

const useMemberMutation = <TInput>(projectId: string, request: (input: TInput) => Promise<unknown>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: request,
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.members(projectId) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
};

export const useAddMember = (projectId: string) =>
  useMemberMutation(projectId, (input: { email: string; role: ProjectRole }) =>
    api(`/projects/${projectId}/members`, { method: "POST", body: input }),
  );

export const useUpdateMemberRole = (projectId: string) =>
  useMemberMutation(projectId, ({ memberId, role }: { memberId: string; role: ProjectRole }) =>
    api(`/projects/${projectId}/members/${memberId}`, { method: "PATCH", body: { role } }),
  );

export const useRemoveMember = (projectId: string) =>
  useMemberMutation(projectId, (memberId: string) =>
    api(`/projects/${projectId}/members/${memberId}`, { method: "DELETE" }),
  );
