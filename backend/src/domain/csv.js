/**
 * CSV writing (RFC 4180). Cells that a spreadsheet would run as a formula
 * (starting with = + - @, tab or carriage return) are prefixed with a quote
 * so an export can't be used for CSV injection.
 */

const FORMULA_START = /^[=+\-@\t\r]/;

export const escapeCell = (value) => {
  if (value === null || value === undefined) return "";
  let text =
    value instanceof Date
      ? value.toISOString()
      : Array.isArray(value)
        ? value.join("; ")
        : String(value);

  if (typeof value === "string" && FORMULA_START.test(text)) {
    text = `'${text}`;
  }
  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
};

/**
 * @param {Array<Record<string, unknown>>} rows
 * @param {Array<{ key: string, header: string }>} columns
 */
export const toCsv = (rows, columns) => {
  const header = columns.map((column) => escapeCell(column.header)).join(",");
  const lines = rows.map((row) => columns.map((column) => escapeCell(row[column.key])).join(","));
  return [header, ...lines].join("\r\n") + "\r\n";
};
