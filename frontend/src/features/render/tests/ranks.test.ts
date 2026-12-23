import { describe, expect, it } from "vitest";

import { filledSegments, ranksFor, shareBelow } from "../utils/ranks";
import { widget } from "./fixtures";

describe("shareBelow", () => {
  const sorted = [0, 0, 0, 2, 5, 9];

  it("gives nothing to a building nobody is below", () => {
    expect(shareBelow(sorted, 0)).toBe(0);
  });

  it("counts the buildings with a smaller value", () => {
    expect(shareBelow(sorted, 5)).toBe(4 / 6);
  });

  it("handles an empty city", () => {
    expect(shareBelow([], 3)).toBe(0);
  });
});

describe("filledSegments", () => {
  it("leaves the meter empty at zero", () => {
    expect(filledSegments(0)).toBe(0);
  });

  it("fills the meter near the top", () => {
    expect(filledSegments(0.95)).toBe(23);
  });

  it("rounds a small share up to one segment", () => {
    expect(filledSegments(0.01)).toBe(1);
  });
});

describe("ranksFor", () => {
  it("sorts each metric ascending", () => {
    const ranks = ranksFor([
      { ...widget, fan_in: 7 },
      { ...widget, fan_in: 1 },
    ]);
    expect(ranks.fanIn).toEqual([1, 7]);
  });

  it("ranks instability too", () => {
    const ranks = ranksFor([
      { ...widget, instability: 0.8 },
      { ...widget, instability: 0.2 },
    ]);
    expect(ranks.instability).toEqual([0.2, 0.8]);
  });
});
