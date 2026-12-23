import { describe, expect, it } from "vitest";

import { claimPage, isClaimedByAnother } from "../city-page";

describe("isClaimedByAnother", () => {
  it("lets the first city have the page", () => {
    expect(isClaimedByAnother("/city/github.com/sqlite/sqlite")).toBe(false);
  });

  it("keeps the page for the city that claimed it", () => {
    claimPage("/city/github.com/sqlite/sqlite");
    expect(isClaimedByAnother("/city/github.com/sqlite/sqlite")).toBe(false);
  });

  it("sends the home page and other cities to a page of their own", () => {
    claimPage("/city/github.com/sqlite/sqlite");
    expect(isClaimedByAnother("/")).toBe(true);
    expect(isClaimedByAnother("/city/github.com/spf13/cobra")).toBe(true);
  });

  it("follows the city to its pinned address", () => {
    claimPage("/city/github.com/sqlite/sqlite");
    claimPage("/city/github.com/sqlite/sqlite@b44d57e");
    expect(isClaimedByAnother("/city/github.com/sqlite/sqlite@b44d57e")).toBe(
      false,
    );
    expect(isClaimedByAnother("/city/github.com/sqlite/sqlite@0000000")).toBe(
      true,
    );
  });
});
