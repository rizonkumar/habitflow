/**
 * Board ordering. Tasks in a column are kept in a dense 0..n-1 order, so a
 * move is "take the task out, insert it at index N" and every task in the
 * affected columns gets a fresh position.
 *
 * Returns the `{ id, statusColumnId, order }` updates to persist; tasks whose
 * column and order did not change are left out.
 */
export const planMove = ({ tasks, taskId, toColumnId, toIndex }) => {
  const moving = tasks.find((task) => task.id === taskId);
  if (!moving) return [];

  const fromColumnId = moving.statusColumnId;
  const byOrder = (a, b) => a.order - b.order;

  const source = tasks
    .filter((task) => task.statusColumnId === fromColumnId && task.id !== taskId)
    .sort(byOrder);
  const target =
    fromColumnId === toColumnId
      ? source
      : tasks.filter((task) => task.statusColumnId === toColumnId).sort(byOrder);

  const index = Math.min(Math.max(0, toIndex), target.length);
  target.splice(index, 0, { ...moving, statusColumnId: toColumnId });

  const columns = fromColumnId === toColumnId ? [target] : [source, target];
  const updates = [];
  for (const column of columns) {
    column.forEach((task, order) => {
      const original = tasks.find((t) => t.id === task.id);
      if (original.order !== order || original.statusColumnId !== task.statusColumnId) {
        updates.push({ id: task.id, statusColumnId: task.statusColumnId, order });
      }
    });
  }
  return updates;
};

const DONE_NAMES = new Set(["done", "completed", "complete", "shipped"]);

/** Whether moving a task into this column means the task is finished. */
export const isDoneColumn = (column) =>
  Boolean(column?.isDone) || DONE_NAMES.has(column?.name?.trim().toLowerCase());
