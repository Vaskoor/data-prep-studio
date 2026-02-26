import { describe, expect, it } from "vitest";
import { applyOp, applyPipeline, Row } from "../src/lib/dataprep/ops";
import { profileColumn } from "../src/lib/dataprep/profiling";

const rows: Row[] = [
  { name: "  Thermos ", price: "1,450", qty: 4 },
  { name: "notebook", price: "", qty: 300 },
  { name: "Thermos", price: "1450", qty: 4 },
];

describe("transform ops", () => {
  it("trims and uppercases", () => {
    const out = applyPipeline(rows, [
      { kind: "trim", column: "name" },
      { kind: "uppercase", column: "name" },
    ]);
    expect(out[0].name).toBe("THERMOS");
  });
  it("casts numbers with comma stripping", () => {
    const out = applyOp(rows, { kind: "castNumber", column: "price" });
    expect(out[0].price).toBe(1450);
    expect(out[1].price).toBeNull();
  });
  it("fills NAs then rounds", () => {
    const out = applyPipeline(rows, [
      { kind: "fillNA", column: "price", value: "0" },
      { kind: "castNumber", column: "price" },
    ]);
    expect(out[1].price).toBe(0);
  });
  it("drops duplicates on name", () => {
    const out = applyPipeline(rows, [{ kind: "dropDuplicates", columns: ["name"] }]);
    expect(out).toHaveLength(2);
  });
});

describe("profiling", () => {
  it("infers numeric columns with outliers", () => {
    const p = profileColumn(
      [{ v: 1 }, { v: 2 }, { v: 2 }, { v: 3 }, { v: 1000 }],
      "v",
    );
    expect(p.inferredType).toBe("number");
    expect(p.outliers).toBe(1);
  });
  it("counts missing values", () => {
    const p = profileColumn(rows, "price");
    expect(p.missing).toBe(1);
  });
});
