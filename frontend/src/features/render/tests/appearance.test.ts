import { describe, expect, it } from "vitest";

import { computeAppearance, rehearsed } from "../utils/appearance";
import type { City } from "../utils/city";
import { EMPTY_FILTER } from "../utils/filter";
import { SCALES, undirectedGraph, widget } from "./fixtures";

describe("cycle filter", () => {
  it("highlights only edges inside a cycle", () => {
    const list = [
      { ...widget, id: "a", cycle_id: 1 },
      { ...widget, id: "b", cycle_id: 1 },
      { ...widget, id: "c", cycle_id: 0 },
    ];
    const city = {
      list,
      indexOf: new Map(list.map((b, i) => [b.id, i])),
      buildings: new Map(list.map((b) => [b.id, b])),
      adj: undirectedGraph([
        ["a", "b"],
        ["a", "c"],
      ]),
      scales: SCALES,
      summary: { districts: [] },
    } as unknown as City;
    const { links } = computeAppearance(city, {
      mode: "typology",
      filter: { ...EMPTY_FILTER, only_cycles: true },
      timeline: null,
      selectedId: null,
      path: [],
      group: null,
      scope: null,
    });
    expect([...links]).toEqual([0, 1]);
  });
});

describe("selected bundle", () => {
  it("brightens the buildings it joins and lights only its arcs", () => {
    const list = ["a", "b", "c"].map((id) => ({ ...widget, id }));
    const city = {
      list,
      indexOf: new Map(list.map((b, i) => [b.id, i])),
      buildings: new Map(list.map((b) => [b.id, b])),
      adj: new Map(),
      scales: SCALES,
      summary: { districts: [] },
    } as unknown as City;
    const { states, links } = computeAppearance(city, {
      mode: "typology",
      filter: EMPTY_FILTER,
      timeline: null,
      selectedId: null,
      path: [],
      group: { members: new Set(["a", "c"]), arcs: [{ from: "a", to: "c" }] },
      scope: null,
    });
    expect([...states]).toEqual([2, 1, 2]);
    expect([...links]).toEqual([0, 2]);
  });
});

describe("rehearsed", () => {
  it("fades one building and leaves the real states alone", () => {
    const states = new Uint8Array([0, 1, 2]);
    expect([...rehearsed(states)]).toEqual([3, 1, 2]);
    expect([...states]).toEqual([0, 1, 2]);
  });

  it("copes with an empty city", () => {
    expect([...rehearsed(new Uint8Array())]).toEqual([]);
  });
});
