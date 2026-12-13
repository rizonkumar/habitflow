import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { escapeCell, toCsv } from "../src/domain/csv.js";

describe("csv", () => {
  it("quotes commas, quotes and newlines", () => {
    assert.equal(escapeCell('say "hi", ok'), '"say ""hi"", ok"');
    assert.equal(escapeCell("two\nlines"), '"two\nlines"');
  });

  it("neutralises spreadsheet formulas in text", () => {
    assert.equal(escapeCell('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
    assert.equal(escapeCell("@sum"), "'@sum");
    assert.equal(escapeCell(-5), "-5");
  });

  it("writes dates, arrays and empty values", () => {
    assert.equal(escapeCell(new Date("2026-01-02T03:04:05Z")), "2026-01-02T03:04:05.000Z");
    assert.equal(escapeCell(["a", "b"]), "a; b");
    assert.equal(escapeCell(null), "");
  });

  it("builds a document with a header row", () => {
    const csv = toCsv(
      [{ a: 1, b: "x" }],
      [
        { key: "a", header: "A" },
        { key: "b", header: "B" },
      ],
    );
    assert.equal(csv, "A,B\r\n1,x\r\n");
  });
});
