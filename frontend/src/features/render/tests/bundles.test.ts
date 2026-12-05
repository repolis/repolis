import { describe, expect, it } from "vitest";

import type { BuildingRef, DistrictInfo, LinkInfo } from "../types";
import {
  buildBundles,
  bundleSummary,
  bundleTitle,
  districtPairKey,
} from "../utils/bundles";

const ref = (id: string): BuildingRef => ({ id, name: id, file: `${id}.c` });
const side = (callCount: number) => ({
  callCount,
  calls: [],
  fieldCount: 0,
  fields: [],
  inCycle: false,
});
const link = (a: string, b: string, aToB: number, bToA = 0): LinkInfo => ({
  a: ref(a),
  b: ref(b),
  aToB: aToB ? side(aToB) : null,
  bToA: bToA ? side(bToA) : null,
});
const district = (name: string) => ({ name }) as DistrictInfo;

// core = district 0 (c1, c2), net = district 1 (n1)
const districtOf = new Map([
  ["c1", 0],
  ["c2", 0],
  ["n1", 1],
]);
const bundles = buildBundles(
  [link("c1", "c2", 9), link("c1", "n1", 1), link("n1", "c2", 5)],
  districtOf,
  [district("core"), district("net")],
);

describe("bundles", () => {
  const bundle = bundles.get(districtPairKey(1, 0))!;

  it("collects only the links that cross between the two districts", () => {
    expect(bundle.links.map((l) => [l.a.id, l.b.id])).toEqual([
      ["n1", "c2"],
      ["n1", "c1"],
    ]);
  });

  it("puts the district that does most of the using first", () => {
    expect(bundle.a.name).toBe("net");
    expect(bundleTitle(bundle)).toBe("net <-> core");
    expect(bundleSummary(bundle)).toBe("2 links, 6 calls");
  });

  it("is never built inside one district", () => {
    expect(bundles.size).toBe(1);
    expect(bundles.has(districtPairKey(0, 0))).toBe(false);
  });

  it("says 1 call, not 1 calls", () => {
    const one = buildBundles([link("c1", "n1", 1)], districtOf, [
      district("core"),
      district("net"),
    ]);
    expect(bundleSummary(one.get(districtPairKey(0, 1))!)).toBe(
      "1 link, 1 call",
    );
  });
});
