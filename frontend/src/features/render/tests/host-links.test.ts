import { describe, expect, it } from "vitest";

import { fileUrlAt } from "../utils/host-links";

const SHA = "27be41434d8149d6d08273b751ec070ad9bf6479";

describe("fileUrlAt", () => {
  it("links each host's file view at the commit and line", () => {
    expect(fileUrlAt("https://github.com/o/r", SHA, "src/a.go", 12)).toBe(
      `https://github.com/o/r/blob/${SHA}/src/a.go#L12`,
    );
    expect(fileUrlAt("https://gitlab.com/o/r", SHA, "a.c", 3)).toBe(
      `https://gitlab.com/o/r/-/blob/${SHA}/a.c#L3`,
    );
    expect(fileUrlAt("https://codeberg.org/o/r", SHA, "a.rs", 3)).toBe(
      `https://codeberg.org/o/r/src/commit/${SHA}/a.rs#L3`,
    );
    expect(fileUrlAt("https://bitbucket.org/o/r", SHA, "a.c", 3)).toBe(
      `https://bitbucket.org/o/r/src/${SHA}/a.c#lines-3`,
    );
  });

  it("leaves the line out when there is none and escapes odd names", () => {
    expect(fileUrlAt("https://github.com/o/r", SHA, "my dir/a#b.c", null)).toBe(
      `https://github.com/o/r/blob/${SHA}/my%20dir/a%23b.c`,
    );
  });
});
