import { describe, expect, it } from "vitest";

import { hasHost, readRepoInput } from "../utils/repo-input";

describe("readRepoInput", () => {
  it.each([
    ["tsoding/nothing", "github.com", "tsoding", "nothing"],
    ["github.com/tsoding/nothing", "github.com", "tsoding", "nothing"],
    [
      "https://github.com/BurntSushi/ripgrep.git",
      "github.com",
      "BurntSushi",
      "ripgrep",
    ],
    [
      "  https://www.github.com/gin-gonic/gin/ ",
      "github.com",
      "gin-gonic",
      "gin",
    ],
    ["http://github.com/spf13/cobra", "github.com", "spf13", "cobra"],
    [
      "https://github.com/gin-gonic/gin?tab=readme#x",
      "github.com",
      "gin-gonic",
      "gin",
    ],
    [
      "https://github.com/sqlite/sqlite/blob/master/README.md",
      "github.com",
      "sqlite",
      "sqlite",
    ],
    [
      "github.com/libgit2/libgit2/tree/main/src",
      "github.com",
      "libgit2",
      "libgit2",
    ],
    ["git@github.com:tsoding/nothing.git", "github.com", "tsoding", "nothing"],
    ["GitLab.com/inkscape/inkscape", "gitlab.com", "inkscape", "inkscape"],
    [
      "https://gitlab.com/inkscape/inkscape/-/tree/master",
      "gitlab.com",
      "inkscape",
      "inkscape",
    ],
    [
      "https://codeberg.org/forgejo/forgejo/src/branch/forgejo",
      "codeberg.org",
      "forgejo",
      "forgejo",
    ],
    [
      "bitbucket.org/atlassian/python-bitbucket/src/master",
      "bitbucket.org",
      "atlassian",
      "python-bitbucket",
    ],
  ])("reads %s", (input, host, owner, repo) => {
    expect(readRepoInput(input)).toEqual({ host, owner, repo });
  });

  it("uses the given host for owner/name", () => {
    expect(readRepoInput("inkscape/inkscape", "gitlab.com")).toEqual({
      host: "gitlab.com",
      owner: "inkscape",
      repo: "inkscape",
    });
  });

  it("asks for input when the field is empty", () => {
    expect(readRepoInput("   ")).toEqual({
      error: "Paste a repository link or owner/name",
    });
  });

  it.each([
    "nothing",
    "github.com/tsoding",
    "example.com/a/b",
    "https://gitlab.com/group/sub/repo",
    "https://github.com/../b",
    "github.com/a/..b",
    "github.com/a/.git",
    "ftp://github.com/a/b",
    "https://user@github.com/a/b",
  ])("rejects %s", (input) => {
    expect(readRepoInput(input)).toHaveProperty("error");
  });
});

describe("hasHost", () => {
  it.each(["https://", "github.com/a", "git@github.com:a/b", "www.gitlab.com"])(
    "sees a host in %s",
    (input) => {
      expect(hasHost(input)).toBe(true);
    },
  );

  it.each(["", "tsoding", "tsoding/nothing"])("sees no host in %s", (input) => {
    expect(hasHost(input)).toBe(false);
  });
});
