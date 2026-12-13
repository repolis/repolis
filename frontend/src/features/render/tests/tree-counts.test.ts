import { describe, expect, it } from "vitest";

import { buildFileTree, buildingsUnder } from "../utils/file-tree";
import {
  countLabel,
  districtSpread,
  hottestLevel,
  shownCounts,
} from "../utils/tree-counts";
import { repoFiles, SCALES } from "./fixtures";

describe("shownCounts", () => {
  it("counts the visible buildings under every node", () => {
    const visible = new Set(["src/net/http/client.go::Conn", "main.go::main"]);
    const counts = shownCounts(buildFileTree(repoFiles), visible);
    expect(counts.get("")).toBe(2);
    expect(counts.get("src")).toBe(1);
    expect(counts.get("src/net/http/client.go")).toBe(1);
    expect(counts.get("src/config.go")).toBe(0);
  });
});

describe("countLabel", () => {
  it("shows a bare total when nothing is hidden", () => {
    expect(countLabel(5, 5)).toBe("5");
  });

  it("shows shown over total when some are hidden", () => {
    expect(countLabel(1, 5)).toBe("1/5");
  });
});

describe("districtSpread", () => {
  it("counts each district, largest first", () => {
    expect(
      districtSpread(buildingsUnder(repoFiles, "src")).map((d) => [
        d.name,
        d.count,
      ]),
    ).toEqual([
      ["Core", 2],
      ["Network", 2],
    ]);
  });
});

describe("hottestLevel", () => {
  const level = (b: { name: string }) =>
    ({ Server: 0.2, Client: 0.9 })[b.name] ?? null;

  it("takes the highest level, not the mean", () => {
    expect(hottestLevel(repoFiles, level, SCALES)).toBe(0.9);
  });

  it("is null when no building has a level", () => {
    expect(hottestLevel(repoFiles, () => null, SCALES)).toBeNull();
  });
});
