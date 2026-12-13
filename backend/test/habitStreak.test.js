import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { computeHabitStreak } from "../src/domain/habitStreak.js";

const daily = (doneDays, today) => computeHabitStreak({ frequency: "daily", doneDays, today });

describe("daily habit streaks", () => {
  it("is zero with no check-ins", () => {
    assert.deepEqual(daily([], "2026-03-10"), { current: 0, longest: 0 });
  });

  it("counts consecutive days ending today", () => {
    const result = daily(["2026-03-08", "2026-03-09", "2026-03-10"], "2026-03-10");
    assert.deepEqual(result, { current: 3, longest: 3 });
  });

  it("keeps the streak alive when today is not done yet", () => {
    const result = daily(["2026-03-08", "2026-03-09"], "2026-03-10");
    assert.equal(result.current, 2);
  });

  it("breaks after a missed day", () => {
    const result = daily(["2026-03-05", "2026-03-06", "2026-03-07", "2026-03-09"], "2026-03-11");
    assert.deepEqual(result, { current: 0, longest: 3 });
  });

  it("crosses month and leap-day boundaries", () => {
    const result = daily(["2028-02-28", "2028-02-29", "2028-03-01"], "2028-03-01");
    assert.equal(result.current, 3);
  });

  it("ignores check-ins after today", () => {
    const result = daily(["2026-03-10", "2026-03-11"], "2026-03-10");
    assert.deepEqual(result, { current: 1, longest: 1 });
  });
});

describe("weekly habit streaks", () => {
  const weekly = (doneDays, today, targetPerWeek = 2) =>
    computeHabitStreak({ frequency: "weekly", targetPerWeek, doneDays, today });

  it("counts weeks that meet the target", () => {
    // Weeks starting Mon 2026-03-02 and Mon 2026-03-09.
    const days = ["2026-03-02", "2026-03-04", "2026-03-09", "2026-03-12"];
    assert.deepEqual(weekly(days, "2026-03-12"), { current: 2, longest: 2 });
  });

  it("does not count the current week until it meets the target", () => {
    const days = ["2026-03-02", "2026-03-04", "2026-03-09"];
    assert.deepEqual(weekly(days, "2026-03-10"), { current: 1, longest: 1 });
  });

  it("breaks on a week that misses the target", () => {
    const days = ["2026-02-23", "2026-02-24", "2026-03-04", "2026-03-09", "2026-03-10"];
    assert.deepEqual(weekly(days, "2026-03-10"), { current: 1, longest: 1 });
  });
});
