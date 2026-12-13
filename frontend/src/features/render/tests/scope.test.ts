import { describe, expect, it } from "vitest";

import type { BuildingInfo } from "../types";
import { scopeSummary } from "../utils/scope";
import { widget } from "./fixtures";

const ref = (id: string) => ({ id, name: id, file: "" });

const building = (id: string, calls: string[], calledBy: string[]) =>
  ({
    ...widget,
    id,
    calls: calls.map(ref),
    called_by: calledBy.map(ref),
  }) as BuildingInfo;

describe("scopeSummary", () => {
  const summary = scopeSummary([
    building("A", ["B", "X", "Y"], ["Z"]),
    building("B", ["X"], ["A", "Z"]),
  ]);

  it("counts the buildings in the folder", () => {
    expect(summary.count).toBe(2);
  });

  it("counts each outside building once and ignores links inside", () => {
    expect(summary.uses).toBe(2);
    expect(summary.usedBy).toBe(1);
  });
});
