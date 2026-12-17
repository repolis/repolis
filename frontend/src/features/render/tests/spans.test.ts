import { describe, expect, it } from "vitest";

import { filesOf, functionNames, sourceTarget } from "../utils/spans";
import { inFile, rect, span } from "./fixtures";

describe("functionNames", () => {
  it("lists functions by name across files and skips the type", () => {
    const spans = [
      span("function", "rect_make", "widget.c"),
      span("type", "Rect", "widget.h"),
      span("function", "rect_area", "widget.h"),
    ];
    expect(functionNames(spans)).toEqual(["rect_area", "rect_make"]);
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
