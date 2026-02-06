// Pure column transform operations — the engine behind the transform panel.
// Every op takes rows + a column and returns new rows; no mutation.

export type Row = Record<string, unknown>;

export type TransformOp =
  | { kind: "trim"; column: string }
  | { kind: "uppercase"; column: string }
  | { kind: "lowercase"; column: string }
  | { kind: "castNumber"; column: string }
  | { kind: "fillNA"; column: string; value: string }
  | { kind: "replace"; column: string; from: string; to: string }
  | { kind: "roundTo"; column: string; places: number }
  | { kind: "dropDuplicates"; columns: string[] };

function toNumber(v: unknown): number | null {
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
}

export function applyOp(rows: Row[], op: TransformOp): Row[] {
  switch (op.kind) {
    case "trim":
      return rows.map((r) => (typeof r[op.column] === "string" ? { ...r, [op.column]: (r[op.column] as string).trim() } : r));
    case "uppercase":
      return rows.map((r) => (typeof r[op.column] === "string" ? { ...r, [op.column]: (r[op.column] as string).toUpperCase() } : r));
    case "lowercase":
      return rows.map((r) => (typeof r[op.column] === "string" ? { ...r, [op.column]: (r[op.column] as string).toLowerCase() } : r));
    case "castNumber":
      return rows.map((r) => ({ ...r, [op.column]: toNumber(r[op.column]) }));
    case "fillNA":
      return rows.map((r) => (r[op.column] === null || r[op.column] === undefined || r[op.column] === "" ? { ...r, [op.column]: op.value } : r));
    case "replace":
      return rows.map((r) => (typeof r[op.column] === "string" ? { ...r, [op.column]: (r[op.column] as string).split(op.from).join(op.to) } : r));
    case "roundTo":
      return rows.map((r) => {
        const n = toNumber(r[op.column]);
        return n === null ? r : { ...r, [op.column]: Number(n.toFixed(op.places)) };
      });
    case "dropDuplicates": {
      const seen = new Set<string>();
      return rows.filter((r) => {
        const key = op.columns.map((c) => String(r[c])).join("");
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }
    default:
      return rows;
  }
}

export function applyPipeline(rows: Row[], ops: TransformOp[]): Row[] {
  return ops.reduce((acc, op) => applyOp(acc, op), rows);
}
