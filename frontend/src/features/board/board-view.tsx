"use client";

import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { ApiError } from "@/lib/api";
import type { BoardColumn, BoardTask, ProjectMember } from "@/lib/types";
import { AvatarStack } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton, LoadingRegion } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useSession } from "@/features/auth/session-store";
import { useMembers } from "@/features/projects/api";
import { useBoard, useCreateColumn, useDeleteColumn, useMoveTask, useUpdateColumn } from "./api";
import { TaskCard } from "./task-card";
import { TaskSheet } from "./task-sheet";

const NO_MEMBERS: ProjectMember[] = [];

type Filter = "all" | "mine" | "unassigned";

const BoardSkeleton = () => (
  <LoadingRegion label="Loading board">
    <div className="flex gap-3 overflow-hidden px-4 sm:px-6 lg:px-8">
      {[3, 2, 4, 2].map((cards, column) => (
        <div key={column} className="grid w-72 shrink-0 content-start gap-2">
          <Skeleton className="h-5 w-28" />
          {Array.from({ length: cards }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ))}
    </div>
  </LoadingRegion>
);

const ColumnDialog = ({
  projectId,
  column,
  open,
  onOpenChange,
}: {
  projectId: string;
  column?: BoardColumn;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const create = useCreateColumn(projectId);
  const update = useUpdateColumn(projectId);
  const [name, setName] = useState(column?.name ?? "");
  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const done = () => onOpenChange(false);
    if (column) update.mutate({ id: column.id, name: trimmed }, { onSuccess: done });
    else create.mutate({ name: trimmed }, { onSuccess: done });
  };
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={column ? "Rename column" : "New column"}
      footer={
        <>
          <Button onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            variant="primary"
            type="submit"
            form="column-form"
            loading={create.isPending || update.isPending}
            disabled={!name.trim()}
          >
            {column ? "Rename" : "Add column"}
          </Button>
        </>
      }
    >
      <form
        id="column-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Field label="Name" htmlFor="column-name">
          <Input
            id="column-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            autoFocus
            autoComplete="off"
          />
        </Field>
      </form>
    </Dialog>
  );
};

export const BoardView = ({ projectId }: { projectId: string }) => {
  const userId = useSession((state) => state.user?.id);
  const board = useBoard(projectId);
  const members = useMembers(projectId);
  const move = useMoveTask(projectId);
  const updateColumn = useUpdateColumn(projectId);
  const deleteColumn = useDeleteColumn(projectId);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const query = useDeferredValue(search.trim().toLowerCase());
  const [sheet, setSheet] = useState<{ task: BoardTask } | { columnId: string } | null>(null);
  const [columnDialog, setColumnDialog] = useState<{ column?: BoardColumn } | null>(null);
  const [removingColumn, setRemovingColumn] = useState<BoardColumn | null>(null);

  const memberList = members.data?.members ?? NO_MEMBERS;
  const memberById = useMemo(() => new Map(memberList.map((m) => [m.userId, m])), [memberList]);
  const role = board.data?.role ?? "viewer";
  const canEdit = role !== "viewer";
  const isAdmin = role === "admin";
  const filtering = filter !== "all" || Boolean(query);

  const tasksByColumn = useMemo(() => {
    const map = new Map<string, BoardTask[]>();
    for (const column of board.data?.columns ?? []) map.set(column.id, []);
    for (const task of board.data?.tasks ?? []) {
      if (filter === "mine" && task.assigneeId !== userId) continue;
      if (filter === "unassigned" && task.assigneeId) continue;
      if (query && !task.title.toLowerCase().includes(query) && !task.tags.some((t) => t.includes(query))) continue;
      map.get(task.statusColumnId)?.push(task);
    }
    for (const list of map.values()) list.sort((a, b) => a.order - b.order);
    return map;
  }, [board.data, filter, query, userId]);

  const onDragEnd = ({ source, destination, draggableId }: DropResult) => {
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    move.mutate({ id: draggableId, statusColumnId: destination.droppableId, order: destination.index });
  };

  if (board.isPending) {
    return (
      <div className="py-6">
        <div className="mb-6 px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-7 w-56" />
        </div>
        <BoardSkeleton />
      </div>
    );
  }
  if (board.isError) {
    const status = board.error instanceof ApiError ? board.error.status : 0;
    return status === 404 || status === 403 ? (
      <EmptyState
        icon="board"
        title={status === 404 ? "This project doesn't exist" : "You're not on this project"}
        description={status === 404 ? "It may have been deleted." : "Ask an admin of the project to invite you."}
        action={
          <Button asChild>
            <Link href="/projects">Back to projects</Link>
          </Button>
        }
      />
    ) : (
      <ErrorState error={board.error} onRetry={() => board.refetch()} retrying={board.isFetching} />
    );
  }

  const { project, columns } = board.data;

  return (
    <div className="flex min-h-[calc(100dvh-3rem)] flex-col lg:min-h-dvh">
      <header className="grid gap-4 px-4 pt-6 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-fg-muted">
          <Link href="/projects" className="hover:text-fg">
            Projects
          </Link>
          <Icon name="arrowRight" size={12} className="text-fg-subtle" />
          <span className="font-mono text-fg-subtle">{project.key}</span>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid gap-1">
            <h1 className="text-xl font-semibold tracking-tight">{project.name}</h1>
            {project.description && <p className="max-w-2xl text-sm text-fg-muted">{project.description}</p>}
          </div>
          <div className="flex items-center gap-2">
            {memberList.length > 0 && (
              <Link href={`/projects/${projectId}/settings`} aria-label="Members" className="rounded-full">
                <AvatarStack names={memberList.map((m) => m.name)} />
              </Link>
            )}
            <Link href={`/projects/${projectId}/settings`} className="contents">
              <IconButton icon="settings" label="Project settings" />
            </Link>
            {canEdit && (
              <Button variant="primary" icon="add" onClick={() => setSheet({ columnId: columns[0]?.id ?? "" })}>
                New task
              </Button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-4">
          <Segmented
            aria-label="Filter tasks"
            value={filter}
            onValueChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "mine", label: "Assigned to me" },
              { value: "unassigned", label: "Unassigned" },
            ]}
          />
          <div className="relative ml-auto w-full sm:w-56">
            <Icon
              name="search"
              size={14}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-fg-subtle"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter cards"
              aria-label="Filter cards"
              className="h-7 w-full rounded-md border border-border-strong bg-surface pr-2.5 pl-8 text-xs outline-none placeholder:text-fg-subtle focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent-soft"
            />
          </div>
          {!canEdit && <span className="text-xs text-fg-subtle">View only</span>}
        </div>
      </header>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex flex-1 snap-x gap-3 overflow-x-auto px-4 py-4 sm:px-6 lg:px-8">
          {columns.map((column) => {
            const tasks = tasksByColumn.get(column.id) ?? [];
            return (
              <section
                key={column.id}
                aria-label={column.name}
                className="flex w-[272px] min-w-[256px] shrink-0 snap-start flex-col rounded-lg bg-surface-2/70 lg:w-auto lg:max-w-[360px] lg:flex-1 dark:bg-surface/60"
              >
                <header className="flex h-10 items-center gap-2 px-3">
                  {column.isDone ? (
                    <Icon name="check" size={14} className="text-success" />
                  ) : (
                    <span className="size-2 rounded-full border-[1.5px] border-fg-subtle" />
                  )}
                  <h2 className="truncate text-sm font-medium">{column.name}</h2>
                  <span className="text-xs text-fg-subtle tabular-nums">{tasks.length}</span>
                  <span className="ml-auto flex items-center">
                    {canEdit && (
                      <IconButton
                        icon="add"
                        size="sm"
                        label={`Add to ${column.name}`}
                        onClick={() => setSheet({ columnId: column.id })}
                      />
                    )}
                    {isAdmin && (
                      <Menu>
                        <MenuTrigger asChild>
                          <IconButton icon="more" size="sm" label={`${column.name} options`} />
                        </MenuTrigger>
                        <MenuContent>
                          <MenuItem icon="edit" onSelect={() => setColumnDialog({ column })}>
                            Rename
                          </MenuItem>
                          <MenuItem
                            icon="check"
                            onSelect={() => updateColumn.mutate({ id: column.id, isDone: !column.isDone })}
                          >
                            {column.isDone ? "Unmark as done column" : "Mark as done column"}
                          </MenuItem>
                          <MenuSeparator />
                          <MenuItem icon="delete" tone="danger" onSelect={() => setRemovingColumn(column)}>
                            Delete column
                          </MenuItem>
                        </MenuContent>
                      </Menu>
                    )}
                  </span>
                </header>
                <Droppable droppableId={column.id} isDropDisabled={!canEdit || filtering}>
                  {(provided, snapshot) => (
                    <ol
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={cn(
                        "flex min-h-24 flex-1 flex-col gap-2 rounded-b-lg px-2 pb-2 transition-colors",
                        snapshot.isDraggingOver && "bg-accent-soft/60",
                      )}
                    >
                      {tasks.map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id}
                          index={index}
                          isDragDisabled={!canEdit || filtering}
                        >
                          {(drag, dragSnapshot) => (
                            <li
                              ref={drag.innerRef}
                              {...drag.draggableProps}
                              {...drag.dragHandleProps}
                              onClick={() => setSheet({ task })}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") setSheet({ task });
                              }}
                              aria-label={`${task.title}. Press space to pick up, Enter to open.`}
                            >
                              <TaskCard
                                task={task}
                                assignee={task.assigneeId ? memberById.get(task.assigneeId) : undefined}
                                dragging={dragSnapshot.isDragging}
                                done={column.isDone}
                              />
                            </li>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {tasks.length === 0 && !snapshot.isDraggingOver && (
                        <li className="flex flex-1 items-center justify-center rounded-md border border-dashed border-border-strong/70 py-6 text-xs text-fg-subtle">
                          {filtering ? "No matching cards" : "Drop tasks here"}
                        </li>
                      )}
                    </ol>
                  )}
                </Droppable>
              </section>
            );
          })}
          {isAdmin && (
            <Tooltip content="Add column">
              <button
                type="button"
                aria-label="Add column"
                onClick={() => setColumnDialog({})}
                className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-border-strong text-fg-muted transition-colors hover:border-fg-subtle hover:text-fg"
              >
                <Icon name="add" size={16} />
              </button>
            </Tooltip>
          )}
        </div>
      </DragDropContext>
      {filtering && canEdit && (
        <p className="px-4 pb-4 text-xs text-fg-subtle sm:px-6 lg:px-8">Clear filters to drag cards.</p>
      )}

      <TaskSheet
        projectId={projectId}
        projectKey={project.key}
        target={sheet}
        columns={columns}
        members={memberList}
        readOnly={!canEdit}
        onClose={() => setSheet(null)}
      />
      {columnDialog && (
        <ColumnDialog
          projectId={projectId}
          column={columnDialog.column}
          open
          onOpenChange={(open) => !open && setColumnDialog(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(removingColumn)}
        onOpenChange={(open) => !open && setRemovingColumn(null)}
        title={`Delete “${removingColumn?.name}”?`}
        description="Only empty columns can be deleted. Move its tasks somewhere else first."
        confirmLabel="Delete column"
        pending={deleteColumn.isPending}
        onConfirm={() =>
          removingColumn &&
          deleteColumn.mutate(removingColumn.id, {
            onSuccess: () => {
              setRemovingColumn(null);
              toast.success("Column deleted");
            },
          })
        }
      />
    </div>
  );
};
