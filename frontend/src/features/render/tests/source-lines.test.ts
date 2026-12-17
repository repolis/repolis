import { describe, expect, it } from "vitest";

import {
  complexStarts,
  HIGH_COMPLEXITY,
  lineOwners,
  outlineOf,
  spansByFile,
} from "../utils/source-lines";
import { inFile, rect, span, widgetModule } from "./fixtures";

describe("spansByFile", () => {
  it("files each span under its own file, not the building's", () => {
    const byFile = spansByFile([rect, widgetModule]);
    expect(byFile.get("widget.c")?.map((o) => o.span.name)).toEqual([
      "rect_make",
      "clamp",
    ]);
    expect(byFile.get("widget.h")?.map((o) => o.building.name)).toEqual([
      "Rect",
    ]);
  });
});

describe("lineOwners", () => {
  it("maps each line to the building whose span covers it", () => {
    const owners = lineOwners(
      spansByFile([rect, widgetModule]).get("widget.c")!,
      40,
    );
    expect(owners[27]?.building.name).toBe("Rect");
    expect(owners[31]?.building.name).toBe("Rect");
    expect(owners[32]).toBeNull();
    expect(owners[34]?.building.name).toBe("widget.c");
  });

  it("gives a line to the narrowest span when spans nest", () => {
    const outer = {
      ...inFile("Outer", "a.rs"),
      spans: [span("type", "Outer", "a.rs", 1, 10)],
    };
    const inner = {
      ...inFile("a.rs", "a.rs"),
      spans: [span("function", "f", "a.rs", 3, 4)],
    };
    const owners = lineOwners(spansByFile([inner, outer]).get("a.rs")!, 10);
    expect(owners[2]?.building.name).toBe("a.rs");
    expect(owners[4]?.building.name).toBe("Outer");
  });

  it("ignores spans past the end of the file", () => {
    const owners = lineOwners(
      [{ building: rect, span: span("function", "f", "x.c", 2, 99) }],
      3,
    );
    expect(owners).toHaveLength(3);
  });
});

describe("outlineOf", () => {
  it("lists a file's definitions by line, methods under their type", () => {
    const outline = outlineOf(
      spansByFile([rect, widgetModule]).get("widget.c")!,
    );
    expect(outline).toEqual([
      { line: 28, label: "Rect.rect_make" },
      { line: 35, label: "clamp" },
    ]);
  });
});

describe("complexStarts", () => {
  it("marks only functions at or above the threshold, at their first line", () => {
    const hot = {
      ...span("function", "parse", "a.c", 5, 40),
      complexity: HIGH_COMPLEXITY,
    };
    const calm = {
      ...span("function", "free", "a.c", 50, 52),
      complexity: HIGH_COMPLEXITY - 1,
    };
    const owned = [hot, calm].map((s) => ({ building: rect, span: s }));
    expect([...complexStarts(owned)]).toEqual([[5, HIGH_COMPLEXITY]]);
  });
});
