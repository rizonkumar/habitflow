"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useMemo, useState } from "react";
import type { Todo } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PageContainer, PageHeader } from "@/components/ui/page";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useUi } from "@/components/layout/ui-store";
import { useProjects } from "@/features/projects/api";
import { useExport } from "@/features/insights/api";
import { useTodos } from "./api";
import { groupCompletedTodos, groupOpenTodos } from "./grouping";
import { InlineComposer } from "./inline-composer";
import { TodoGroups, TodoListSkeleton } from "./todo-list";
import { TodoSheet } from "./todo-sheet";

type Status = "todo" | "completed";
const ALL = "all";

const matches = (todo: Todo, query: string) => {
  if (!query) return true;
  const q = query.toLowerCase();
  return todo.title.toLowerCase().includes(q) || todo.tags.some((tag) => tag.includes(q));
};

export const TodosView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const status = (params.get("status") as Status) ?? "todo";
  const projectFilter = params.get("project") ?? ALL;
  const openId = params.get("task");
  const [search, setSearch] = useState("");
  const query = useDeferredValue(search.trim());

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const { data: projects = [] } = useProjects();
  const todosQuery = useTodos({
    status,
    projectId: projectFilter === ALL ? undefined : projectFilter,
  });
  const exportCsv = useExport();
  const setQuickAddOpen = useUi((state) => state.setQuickAddOpen);

  const todos = useMemo(() => (todosQuery.data ?? []).filter((todo) => matches(todo, query)), [todosQuery.data, query]);
  const groups = useMemo(
    () => (status === "todo" ? groupOpenTodos(todos) : groupCompletedTodos(todos)),
    [todos, status],
  );
  const openTodo = (todosQuery.data ?? []).find((todo) => todo.id === openId) ?? null;

  const body = () => {
    if (todosQuery.isPending) return <TodoListSkeleton />;
    if (todosQuery.isError) {
      return (
        <ErrorState error={todosQuery.error} onRetry={() => todosQuery.refetch()} retrying={todosQuery.isFetching} />
      );
    }
    if (groups.length === 0) {
      if (query) {
        return (
          <EmptyState
            icon="search"
            title="No matching tasks"
            description={`Nothing matches “${query}”. Try another word or a tag.`}
          />
        );
      }
      return status === "todo" ? (
        <EmptyState
          icon="todos"
          title="You're all clear"
          description="No open tasks. Add one above, or press C from anywhere."
        />
      ) : (
        <EmptyState
          icon="check"
          title="Nothing completed yet"
          description="Tasks you finish show up here, grouped by day."
        />
      );
    }
    return <TodoGroups groups={groups} projects={projects} onOpen={(todo) => setParam("task", todo.id)} />;
  };

  return (
    <PageContainer>
      <PageHeader
        title="My tasks"
        description={
          todosQuery.data
            ? `${todosQuery.data.length} ${status === "todo" ? "open" : "completed"}${projectFilter !== ALL ? " in this project" : ""}`
            : "Everything on your plate, by when it's due."
        }
        actions={
          <>
            <Button
              variant="ghost"
              icon="download"
              onClick={() => exportCsv.mutate("todos")}
              loading={exportCsv.isPending}
            >
              Export
            </Button>
            <Button variant="primary" icon="add" onClick={() => setQuickAddOpen(true)}>
              New task
            </Button>
          </>
        }
      />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Segmented
          aria-label="Status"
          value={status}
          onValueChange={(value) => setParam("status", value === "todo" ? null : value)}
          options={[
            { value: "todo", label: "Open" },
            { value: "completed", label: "Completed" },
          ]}
        />
        <Select
          aria-label="Project"
          size="sm"
          className="w-auto min-w-36"
          value={projectFilter}
          onValueChange={(value) => setParam("project", value === ALL ? null : value)}
          options={[
            { value: ALL, label: "All projects" },
            { value: "none", label: "No project" },
            ...projects.map((project) => ({ value: project.id, label: project.name })),
          ]}
        />
        <div className="relative ml-auto w-full sm:w-64">
          <Icon
            name="search"
            size={14}
            className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-fg-subtle"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter by title or tag"
            aria-label="Filter tasks"
            className="h-7 w-full rounded-md border border-border-strong bg-surface pr-2.5 pl-8 text-xs outline-none placeholder:text-fg-subtle focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent-soft"
          />
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-border bg-surface">
        {status === "todo" && (
          <div className="border-b border-border">
            <InlineComposer
              placeholder="Add a task and press Enter"
              defaults={projectFilter !== ALL && projectFilter !== "none" ? { projectId: projectFilter } : undefined}
            />
          </div>
        )}
        {body()}
      </div>

      <TodoSheet todo={openTodo} onClose={() => setParam("task", null)} />
    </PageContainer>
  );
};
