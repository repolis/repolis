import { describe, expect, it } from "vitest";

import {
  buildCity,
  hoverInfo,
  linkBetween,
  selection,
  type RawCity,
} from "../utils/city";

const building = (id: string) => ({
  id,
  name: id,
  source_file: `${id}.c`,
  num_methods: 1,
  num_fields: 1,
  lines_of_code: 10,
});

const edge = (source: string, target: string, weight: number) => ({
  source,
  target,
  weight,
  kind: "call",
  in_cycle: false,
});

// core = district 0 (c1, c2), net = district 1 (n1); city order c1, c2, n1
const raw = {
  districts: [
    { id: "core", name: "core", buildings: [building("c1"), building("c2")] },
    { id: "net", name: "net", buildings: [building("n1")] },
  ],
  dependencies: [edge("c1", "c2", 2), edge("n1", "c1", 3)],
  stats: {},
} as unknown as RawCity;

describe("city", () => {
  const city = buildCity(raw);

  it("finds a link from either end", () => {
    expect(linkBetween(city, "c2", "c1")).toBe(linkBetween(city, "c1", "c2"));
    expect(linkBetween(city, "c2", "n1")).toBeNull();
  });

  it("selects an arc by its two buildings", () => {
    const arc = {
      type: "Link" as const,
      index: { first_building: 0, second_building: 2 },
    };
    expect(selection(city, arc).type).toBe("Link");
    expect(hoverInfo(city, arc)?.name).toBe("n1 -> c1");
  });

  it("selects a bundle by its two districts", () => {
    const picked = selection(city, {
      type: "Bundle",
      index: { first_district: 0, second_district: 1 },
    });
    expect(picked.type === "Bundle" && picked.data.links.length).toBe(1);
  });

  it("selects nothing for a bundle inside one district", () => {
    const picked = selection(city, {
      type: "Bundle",
      index: { first_district: 0, second_district: 0 },
    });
    expect(picked.type).toBe("None");
  });
});
