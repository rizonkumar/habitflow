import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { addDays, diffDays, eachDay, isDayKey, startOfWeek } from "../src/domain/dates.js";
import { sleepMinutes } from "../src/domain/sleep.js";

describe("day keys", () => {
  it("validates real calendar days only", () => {
    assert.equal(isDayKey("2026-02-28"), true);
    assert.equal(isDayKey("2026-02-30"), false);
    assert.equal(isDayKey("2026-2-1"), false);
  });

  it("does arithmetic across months", () => {
    assert.equal(addDays("2026-01-31", 1), "2026-02-01");
    assert.equal(diffDays("2026-01-01", "2026-03-01"), 59);
    assert.deepEqual(eachDay("2026-01-30", "2026-02-01"), [
      "2026-01-30",
      "2026-01-31",
      "2026-02-01",
    ]);
  });

  it("finds the Monday of the week", () => {
    assert.equal(startOfWeek("2026-03-15"), "2026-03-09"); // Sunday
    assert.equal(startOfWeek("2026-03-09"), "2026-03-09"); // Monday
  });
});

describe("sleepMinutes", () => {
  it("measures a night that crosses midnight", () => {
    assert.equal(sleepMinutes("2026-03-09T23:15:00Z", "2026-03-10T07:00:00Z"), 465);
  });

  it("rejects wake before bed and impossible lengths", () => {
    assert.equal(sleepMinutes("2026-03-10T07:00:00Z", "2026-03-09T23:00:00Z"), null);
    assert.equal(sleepMinutes("2026-03-08T07:00:00Z", "2026-03-10T07:00:00Z"), null);
  });
});
