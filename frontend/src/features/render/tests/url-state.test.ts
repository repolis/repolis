import { describe, expect, it } from "vitest";

import { decodeView, EMPTY_VIEW, encodeView } from "../utils/url-state";

describe("url state", () => {
  it("leaves the default view out of the URL", () => {
    expect(encodeView(EMPTY_VIEW)).toBe("");
  });

  it("round-trips a pinned folder", () => {
    const view = { ...EMPTY_VIEW, scope: "src/net/http" };
    expect(decodeView(encodeView(view))).toEqual(view);
  });

  it("round-trips an open file with and without a line", () => {
    for (const source of [
      { file: "src/a.go", line: 120 },
      { file: "src/a.go", line: null },
    ]) {
      const view = { ...EMPTY_VIEW, source };
      expect(decodeView(encodeView(view))).toEqual(view);
    }
  });

  it("reads a line of zero as no line", () => {
    expect(decodeView("#src=a.c:0").source).toEqual({
      file: "a.c",
      line: null,
    });
  });

  it("reads an empty folder as none", () => {
    expect(decodeView("#in=").scope).toBeNull();
  });
});
