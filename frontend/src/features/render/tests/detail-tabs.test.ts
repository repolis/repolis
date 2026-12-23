import { describe, expect, it } from "vitest";

import { detailTabs, tabFor } from "../utils/detail-tabs";
import { inFile, rect, span } from "./fixtures";

describe("detailTabs", () => {
  it("offers only About for a building with nothing inside", () => {
    const bare = {
      ...inFile("bare.c", "bare.c"),
      fields: [],
      calls: [],
      called_by: [],
      spans: [],
    };
    expect(detailTabs(bare).map((t) => t.id)).toEqual(["about"]);
  });

  it("counts what each tab holds", () => {
    const full = {
      ...rect,
      fields: ["w", "h", "d"],
      calls: [{ id: "a", name: "a", file: "a.c" }],
      called_by: [{ id: "b", name: "b", file: "b.c" }],
      spans: [
        span("type", "Rect", "widget.h"),
        span("function", "rect_make", "widget.c"),
      ],
    };
    expect(detailTabs(full)).toEqual([
      { id: "about", label: "About", count: null },
      { id: "functions", label: "Functions", count: 1 },
      { id: "fields", label: "Fields", count: 3 },
      { id: "links", label: "Links", count: 2 },
      { id: "files", label: "Files", count: 2 },
    ]);
  });
});

describe("tabFor", () => {
  const lists = { fields: [], calls: [], called_by: [] };

  it("falls back to About when the building has no such tab", () => {
    expect(tabFor({ ...rect, ...lists, spans: [] }, "functions")).toBe("about");
  });

  it("keeps the wanted tab when the building has it", () => {
    const spans = [span("function", "area", "widget.h")];
    expect(tabFor({ ...rect, ...lists, spans }, "functions")).toBe("functions");
  });
});
