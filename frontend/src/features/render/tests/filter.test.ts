import { describe, expect, it } from "vitest";

import {
  activeFilters,
  EMPTY_FILTER,
  framedIds,
  matches,
  visibleBuildings,
} from "../utils/filter";
import { inFile, widget } from "./fixtures";

describe("filter", () => {
  it("matches everything when empty", () => {
    expect(matches(EMPTY_FILTER, widget)).toBe(true);
  });

  it("composes predicates with and", () => {
    const f = { ...EMPTY_FILTER, language: "C", min_methods: 4 };
    expect(matches(f, widget)).toBe(true);
    expect(matches({ ...f, min_methods: 5 }, widget)).toBe(false);
    expect(matches({ ...f, language: "Rust" }, widget)).toBe(false);
  });

  it("matches text as a case-insensitive substring", () => {
    expect(matches({ ...EMPTY_FILTER, text: "wid" }, widget)).toBe(true);
    expect(matches({ ...EMPTY_FILTER, text: "nope" }, widget)).toBe(false);
  });

  it("selects only unreferenced buildings for no-callers", () => {
    const f = { ...EMPTY_FILTER, only_no_callers: true };
    expect(matches(f, widget)).toBe(false);
    expect(matches(f, { ...widget, fan_in: 0 })).toBe(true);
  });
});

describe("activeFilters", () => {
  it("counts the filters set in Explore, not the cycles tool", () => {
    expect(activeFilters(EMPTY_FILTER)).toBe(0);
    expect(
      activeFilters({
        ...EMPTY_FILTER,
        language: "C",
        min_methods: 4,
        only_cycles: true,
      }),
    ).toBe(2);
  });
});

describe("visible buildings", () => {
  const early = { ...inFile("Early", "early.c"), born_day: 1 };
  const late = { ...inFile("Late", "late.c"), born_day: 9 };
  const both = [early, late];

  it("leaves out what is not built yet on the chosen day", () => {
    expect(visibleBuildings(both, EMPTY_FILTER, 5)).toEqual([early]);
    expect(visibleBuildings(both, EMPTY_FILTER, null)).toEqual(both);
  });

  it("frames only what can be seen", () => {
    expect(framedIds(both, EMPTY_FILTER, 5)).toEqual([early.id]);
  });

  it("frames everything when the filter hides it all", () => {
    const rust = { ...EMPTY_FILTER, language: "Rust" };
    expect(framedIds(both, rust, null)).toEqual([early.id, late.id]);
  });
});
