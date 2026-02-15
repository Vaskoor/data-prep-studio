// Column profiling: types, missingness, cardinality and numeric stats.

import { Row } from "./ops";

export type ColumnProfile = {
  column: string;
  inferredType: "number" | "date" | "string" | "empty";
  missing: number;
  total: number;
  unique: number;
  min?: number;
  max?: number;
  mean?: number;
  outliers?: number;
};

function isNumberLike(v: unknown): boolean {
  if (v === null || v === undefined || v === "") return false;
  return Number.isFinite(Number(String(v).replace(/,/g, "").trim()));
}

function isDateLike(v: unknown): boolean {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v.trim());
}

export function profileColumn(rows: Row[], column: string): ColumnProfile {
  const values = rows.map((r) => r[column]);
  const total = values.length;
  const missing = values.filter((v) => v === null || v === undefined || v === "").length;
  const present = values.filter((v) => v !== null && v !== undefined && v !== "");
  const unique = new Set(present.map((v) => String(v))).size;
  let inferredType: ColumnProfile["inferredType"] = present.length ? "string" : "empty";
  if (present.length && present.every(isNumberLike)) inferredType = "number";
  else if (present.length && present.every(isDateLike)) inferredType = "date";

  const profile: ColumnProfile = { column, inferredType, missing, total, unique };

  if (inferredType === "number") {
    const nums = present.map((v) => Number(String(v).replace(/,/g, "").trim()));
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const mean = nums.reduce((s, n) => s + n, 0) / nums.length;
    const sd = Math.sqrt(nums.reduce((s, n) => s + (n - mean) ** 2, 0) / nums.length);
    profile.min = Math.round(min * 1000) / 1000;
    profile.max = Math.round(max * 1000) / 1000;
    profile.mean = Math.round(mean * 1000) / 1000;
    profile.outliers = sd > 0 ? nums.filter((n) => Math.abs(n - mean) > 2 * sd).length : 0;
  }
  return profile;
}

export function profileDataset(rows: Row[], columns?: string[]): ColumnProfile[] {
  const cols = columns || (rows.length ? Object.keys(rows[0]) : []);
  return cols.map((c) => profileColumn(rows, c));
}
