import { describe, expect, it } from "vitest";

import type { CycleInfo, LinkInfo, PathInfo, SelectPayload } from "../types";
import {
  highlightedGroup,
  highlightedPath,
  toggledCycle,
} from "../utils/highlight";

const cycles = [
  {
    id: 1,
    loops: [
      ["a", "b"],
      ["a", "b", "c"],
    ],
  },
  { id: 2, loops: [] as string[][] },
] as CycleInfo[];

const nothing: SelectPayload = { type: "None" };

const linkOf = (from: string, to: string) =>
  ({ a: { id: from }, b: { id: to } }) as LinkInfo;

const link: SelectPayload = { type: "Link", data: linkOf("a", "b") };

const bundle = {
  type: "Bundle",
  data: { links: [linkOf("a", "b"), linkOf("a", "c")] },
} as SelectPayload;

describe("toggledCycle", () => {
  it("opens a cycle at its first loop", () => {
    expect(toggledCycle(cycles, null, 1)?.loop).toEqual(["a", "b"]);
  });

  it("closes the cycle that is already open", () => {
    const open = toggledCycle(cycles, null, 1);
    expect(toggledCycle(cycles, open, 1)).toBeNull();
  });

  it("has nothing to show for a cycle without loops", () => {
    expect(toggledCycle(cycles, null, 2)).toBeNull();
  });
});

describe("highlightedPath", () => {
  const traced = { ids: ["x", "y"], info: {} as PathInfo };
  const cycle = toggledCycle(cycles, null, 1);

  it("puts a traced path before a cycle and a selected link", () => {
    expect(highlightedPath(link, traced, cycle)).toEqual(["x", "y"]);
  });

  it("closes the loop of a focused cycle", () => {
    expect(highlightedPath(link, null, cycle)).toEqual(["a", "b", "a"]);
  });

  it("falls back to the ends of the selected link", () => {
    expect(highlightedPath(link, null, null)).toEqual(["a", "b"]);
    expect(highlightedPath(nothing, null, null)).toEqual([]);
  });
});

describe("highlightedGroup", () => {
  it("lights every building and arc of a selected bundle", () => {
    const group = highlightedGroup(bundle, null);
    expect(group?.members).toEqual(new Set(["a", "b", "c"]));
    expect(group?.arcs).toEqual([
      { from: "a", to: "b" },
      { from: "a", to: "c" },
    ]);
  });

  it("lets a preview replace the selected bundle", () => {
    expect(highlightedGroup(bundle, ["z"])).toEqual({
      members: new Set(["z"]),
      arcs: [],
    });
  });

  it("is empty for any other selection", () => {
    expect(highlightedGroup(link, null)).toBeNull();
  });
});
