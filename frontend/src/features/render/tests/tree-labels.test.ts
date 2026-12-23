import { describe, expect, it } from "vitest";

import { buildFileTree, type FolderNode } from "../utils/file-tree";
import { districtSpread } from "../utils/tree-counts";
import { folderTitle, plural, standInDetail } from "../utils/tree-labels";
import { repoFiles } from "./fixtures";

describe("standInDetail", () => {
  it("hides a name that repeats the file", () => {
    expect(standInDetail("main.go", "main")).toBeUndefined();
    expect(standInDetail("main.go", "main.go")).toBeUndefined();
  });

  it("keeps a name that differs from the file", () => {
    expect(standInDetail("config.go", "Config")).toBe("Config");
  });
});

describe("folderTitle", () => {
  it("lists the size and the districts", () => {
    const src = buildFileTree(repoFiles).children[0] as FolderNode;
    expect(folderTitle(src, districtSpread(src.buildings))).toBe(
      "src: 4 buildings. Districts: Core 2, Network 2",
    );
  });
});

describe("plural", () => {
  it("adds an s except for one", () => {
    expect(plural(1, "file")).toBe("1 file");
    expect(plural(3, "file")).toBe("3 files");
    expect(plural(2134, "file")).toBe("2,134 files");
  });
});
