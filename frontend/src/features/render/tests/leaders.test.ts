import { describe, expect, it } from "vitest";

import { colorMode } from "../utils/color-modes";
import { leaders, leaderTitle, leaderValue } from "../utils/leaders";
import { SCALES, widget } from "./fixtures";

const city = [
  { ...widget, id: "a", fan_in: 1, lines_of_code: 50 },
  { ...widget, id: "b", fan_in: 9, lines_of_code: 10 },
  { ...widget, id: "c", fan_in: 4, lines_of_code: 90, smell: "god" as const },
];
const ids = (list: { id: string }[]) => list.map((b) => b.id);

describe("leaders", () => {
  it("ranks by the colour mode's own level", () => {
    const top = leaders(city, colorMode("fanin"), { ...SCALES, fanIn: 9 }, 2);
    expect(ids(top)).toEqual(["b", "c"]);
  });

  it("ranks by size when the mode has no level", () => {
    expect(ids(leaders(city, colorMode("typology"), SCALES, 3))).toEqual([
      "c",
      "a",
      "b",
    ]);
  });

  it("puts smelly buildings first in the smells mode", () => {
    expect(ids(leaders(city, colorMode("smells"), SCALES, 1))).toEqual(["c"]);
  });
});

describe("leaderValue", () => {
  it("says what the mode measures", () => {
    expect(leaderValue("fanin", city[1])).toBe("used by 9");
  });

  it("falls back to lines", () => {
    expect(leaderValue("typology", city[2])).toBe("90 lines");
  });
});

describe("leaderTitle", () => {
  it("names the list after the mode", () => {
    expect(leaderTitle("churn")).toBe("Most edited");
    expect(leaderTitle("language")).toBe("Largest");
  });
});
