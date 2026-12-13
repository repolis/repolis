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

  it("reads an empty folder as none", () => {
    expect(decodeView("#in=").scope).toBeNull();
  });
});
