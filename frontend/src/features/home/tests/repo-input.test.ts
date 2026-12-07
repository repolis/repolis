import { describe, expect, it } from "vitest";

import { hasHost, readRepoInput, shortForm } from "../utils/repo-input";

const ACCEPTED = [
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
    "https://gitlab.com/alice.dev/project",
    "gitlab.com",
    "alice.dev",
    "project",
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
];

describe("readRepoInput", () => {
  it.each(ACCEPTED)("reads %s", (input, host, owner, repo) => {
    expect(readRepoInput(input)).toEqual({ host, owner, repo });
  });

  it.each(ACCEPTED)(
    "reads the short form of %s again",
    (_, host, owner, repo) => {
      expect(readRepoInput(`${owner}/${repo}`, host)).toEqual({
        host,
        owner,
        repo,
      });
    },
  );

  it("rejects an unknown host when another forge is in the chip", () => {
    expect(readRepoInput("example.com/a/b", "codeberg.org")).toHaveProperty(
      "error",
    );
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
    "alice.dev/project",
    "https://example.com/a/b",
    "https://gitlab.com/group/sub/repo",
    "https://github.com/../b",
    "github.com/a/b/../c",
    "github.com/a/..b",
    "github.com/a/.git",
    "github.com/a/b.git.git",
    "ftp://github.com/a/b",
    "//localhost/a/b",
    "https://user@github.com/a/b",
  ])("rejects %s", (input) => {
    expect(readRepoInput(input)).toHaveProperty("error");
  });
});

describe("hasHost", () => {
  it.each([
    "https://",
    "//",
    "github.com/a",
    "git@github.com:a/b",
    "www.gitlab.com",
  ])("sees a host in %s", (input) => {
    expect(hasHost(input)).toBe(true);
  });

  it.each(["", "tsoding", "tsoding/nothing", "alice.dev/project"])(
    "sees no host in %s",
    (input) => {
      expect(hasHost(input)).toBe(false);
    },
  );
});

describe("shortForm", () => {
  it("gives owner/repo when it reads back the same", () => {
    expect(
      shortForm({ host: "gitlab.com", owner: "alice.dev", repo: "project" }),
    ).toBe("alice.dev/project");
  });

  it("keeps the full link when the owner reads as a host", () => {
    expect(
      shortForm({ host: "gitlab.com", owner: "github.com", repo: "project" }),
    ).toBeNull();
  });
});
