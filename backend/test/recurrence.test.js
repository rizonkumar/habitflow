import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { nextDueDate, nextOccurrence } from "../src/domain/recurrence.js";

const iso = (date) => date.toISOString().slice(0, 10);

describe("nextOccurrence", () => {
  it("adds days and weeks", () => {
    const from = new Date("2026-03-10T09:00:00Z");
    assert.equal(iso(nextOccurrence(from, { frequency: "daily" })), "2026-03-11");
    assert.equal(iso(nextOccurrence(from, { frequency: "daily", interval: 3 })), "2026-03-13");
    assert.equal(iso(nextOccurrence(from, { frequency: "weekly", interval: 2 })), "2026-03-24");
  });

  it("clamps monthly rules to the end of short months", () => {
    const jan31 = new Date("2026-01-31T09:00:00Z");
    const feb = nextOccurrence(jan31, { frequency: "monthly" });
    assert.equal(iso(feb), "2026-02-28");
    const mar = nextOccurrence(feb, { frequency: "monthly", anchorDay: 31 });
    assert.equal(iso(mar), "2026-03-31");
  });

  it("rolls the year over", () => {
    const from = new Date("2026-11-15T00:00:00Z");
    assert.equal(iso(nextOccurrence(from, { frequency: "monthly", interval: 3 })), "2027-02-15");
  });
});

describe("nextDueDate", () => {
  it("never schedules the next copy in the past", () => {
    const now = new Date("2026-03-20T12:00:00Z");
    const next = nextDueDate({
      dueDate: new Date("2026-03-01T09:00:00Z"),
      recurrence: { frequency: "weekly", interval: 1 },
      now,
    });
    assert.equal(iso(next), "2026-03-22");
  });

  it("starts from now when the todo had no due date", () => {
    const now = new Date("2026-03-20T12:00:00Z");
    const next = nextDueDate({ dueDate: null, recurrence: { frequency: "daily" }, now });
    assert.equal(iso(next), "2026-03-21");
  });
});
