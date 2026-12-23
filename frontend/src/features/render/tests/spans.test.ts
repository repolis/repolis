import { describe, expect, it } from "vitest";

import {
  filesOf,
  functionsOf,
  holdsCodeOf,
  sourceTarget,
} from "../utils/spans";
import { inFile, rect, span } from "./fixtures";

describe("functionsOf", () => {
  it("lists functions by name across files and skips the type", () => {
    const spans = [
      span("function", "rect_make", "widget.c"),
      span("type", "Rect", "widget.h"),
      span("function", "rect_area", "widget.h"),
    ];
    const names = functionsOf(spans).map((s) => s.name);
    expect(names).toEqual(["rect_area", "rect_make"]);
  });

  it("puts the most complex function first", () => {
    const simple = { ...span("function", "area", "a.c"), complexity: 1 };
    const branchy = { ...span("function", "parse", "a.c"), complexity: 24 };
    expect(functionsOf([simple, branchy])).toEqual([branchy, simple]);
  });
});

describe("sourceTarget", () => {
  it("opens the building's own file at its first line there", () => {
    expect(sourceTarget(rect)).toEqual({ file: "widget.h", line: 12 });
  });

  it("opens the file at the top when no span is in it", () => {
    const bare = { ...inFile("Bare", "bare.c"), spans: [] };
    expect(sourceTarget(bare)).toEqual({ file: "bare.c", line: null });
  });
});

describe("filesOf", () => {
  it("counts a building's spans per file with the first line in each", () => {
    const spread = {
      ...rect,
      spans: [...rect.spans, span("function", "rect_free", "widget.c", 10, 12)],
    };
    expect(filesOf(spread)).toEqual([
      { file: "widget.c", count: 2, firstLine: 10 },
      { file: "widget.h", count: 1, firstLine: 12 },
    ]);
  });
});

describe("holdsCodeOf", () => {
  it("knows every file a building has code in", () => {
    expect(holdsCodeOf({ file: "widget.h", line: null }, rect)).toBe(true);
    expect(holdsCodeOf({ file: "widget.c", line: null }, rect)).toBe(true);
    expect(holdsCodeOf({ file: "other.c", line: null }, rect)).toBe(false);
  });

  it("holds nothing while no file is open", () => {
    expect(holdsCodeOf(null, rect)).toBe(false);
  });
});
