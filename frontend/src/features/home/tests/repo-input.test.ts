import { describe, expect, it } from "vitest";

import { hostOf, readRepoInput } from "../utils/repo-input";

describe("readRepoInput", () => {
  it("reads owner/name as a GitHub repository", () => {
    expect(readRepoInput("tsoding/nothing")).toEqual({
      host: "github.com",
      owner: "tsoding",
      repo: "nothing",
    });
  });

  it("reads a host without a scheme", () => {
    expect(readRepoInput("gitlab.com/inkscape/inkscape")).toEqual({
      host: "gitlab.com",
      owner: "inkscape",
      repo: "inkscape",
    });
  });

  it("reads a full link and ignores surrounding spaces", () => {
    expect(readRepoInput("  https://github.com/gin-gonic/gin.git ")).toEqual({
      host: "github.com",
      owner: "gin-gonic",
      repo: "gin",
    });
  });

  it("asks for input when the field is empty", () => {
    expect(readRepoInput("   ")).toEqual({
      error: "Paste a repository link or owner/name",
    });
  });

  it("rejects a host that is not supported", () => {
    expect(readRepoInput("example.com/a/b")).toHaveProperty("error");
  });

  it("rejects a name without an owner", () => {
    expect(readRepoInput("nothing")).toHaveProperty("error");
  });
});

describe("hostOf", () => {
  it("falls back to GitHub", () => {
    expect(hostOf("")).toBe("github.com");
    expect(hostOf("tsoding/nothing")).toBe("github.com");
  });

  it("recognises a supported host in any form", () => {
    expect(hostOf("https://www.codeberg.org/x/y")).toBe("codeberg.org");
    expect(hostOf("GitLab.com/x/y")).toBe("gitlab.com");
  });
});
