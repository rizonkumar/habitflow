import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isDoneColumn, planMove } from "../src/domain/boardOrder.js";

const tasks = [
  { id: "a", statusColumnId: "todo", order: 0 },
  { id: "b", statusColumnId: "todo", order: 1 },
  { id: "c", statusColumnId: "todo", order: 2 },
  { id: "d", statusColumnId: "done", order: 0 },
];

const apply = (updates) =>
  tasks
    .map((task) => ({ ...task, ...updates.find((u) => u.id === task.id) }))
    .sort((x, y) => x.statusColumnId.localeCompare(y.statusColumnId) || x.order - y.order)
    .map((task) => `${task.statusColumnId}:${task.id}`);

describe("planMove", () => {
  it("reorders within a column", () => {
    const updates = planMove({ tasks, taskId: "c", toColumnId: "todo", toIndex: 0 });
    assert.deepEqual(apply(updates), ["done:d", "todo:c", "todo:a", "todo:b"]);
  });

  it("moves across columns and closes the gap behind", () => {
    const updates = planMove({ tasks, taskId: "a", toColumnId: "done", toIndex: 1 });
    assert.deepEqual(apply(updates), ["done:d", "done:a", "todo:b", "todo:c"]);
    assert.deepEqual(
      updates.find((u) => u.id === "b"),
      { id: "b", statusColumnId: "todo", order: 0 },
    );
  });

  it("clamps an index past the end", () => {
    const updates = planMove({ tasks, taskId: "a", toColumnId: "done", toIndex: 99 });
    assert.equal(updates.find((u) => u.id === "a").order, 1);
  });

  it("returns nothing for a move that changes nothing", () => {
    assert.deepEqual(planMove({ tasks, taskId: "b", toColumnId: "todo", toIndex: 1 }), []);
  });

  it("renumbers legacy columns where every order is 0", () => {
    const legacy = tasks.map((task) => ({ ...task, order: 0 }));
    const updates = planMove({ tasks: legacy, taskId: "a", toColumnId: "todo", toIndex: 2 });
    assert.deepEqual(updates.map((u) => `${u.id}:${u.order}`).sort(), ["a:2", "c:1"]);
  });
});

describe("isDoneColumn", () => {
  it("honours the flag and common names", () => {
    assert.equal(isDoneColumn({ name: "Shipping", isDone: true }), true);
    assert.equal(isDoneColumn({ name: " Completed " }), true);
    assert.equal(isDoneColumn({ name: "In review" }), false);
  });
});
