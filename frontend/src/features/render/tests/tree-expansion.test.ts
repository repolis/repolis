import { describe, expect, it } from "vitest";

import { buildFileTree } from "../utils/file-tree";
import {
  initiallyOpen,
  rowFor,
  toggled,
  withPaths,
} from "../utils/tree-expansion";
import { inFile, repoFiles } from "./fixtures";

const root = buildFileTree(repoFiles);
const CLIENT = "src/net/http/client.go";

describe("withPaths", () => {
  it("returns the same set when every path is already open", () => {
    const open = new Set(["src", "src/net/http"]);
    expect(withPaths(open, ["src"])).toBe(open);
  });

  it("adds the missing paths", () => {
    expect([...withPaths(new Set(["src"]), ["src", "src/net/http"])]).toEqual([
      "src",
      "src/net/http",
    ]);
  });
});

describe("toggled", () => {
  it("opens a closed path and closes an open one", () => {
    expect(toggled(new Set(), "src").has("src")).toBe(true);
    expect(toggled(new Set(["src"]), "src").has("src")).toBe(false);
  });
});

describe("initiallyOpen", () => {
  it("opens the way down to each given path", () => {
    expect([...initiallyOpen(root, [CLIENT, null])]).toEqual([
      "src",
      "src/net/http",
      CLIENT,
    ]);
  });

  it("opens a lone top folder", () => {
    const lone = buildFileTree([inFile("A", "app/a.go")]);
    expect([...initiallyOpen(lone, [])]).toEqual(["app"]);
  });
});

describe("rowFor", () => {
  const conn = `${CLIENT}::Conn`;

  it("marks the building when everything above it is open", () => {
    const open = new Set(["src", "src/net/http", CLIENT]);
    expect(rowFor(root, open, conn, CLIENT)).toBe(conn);
  });

  it("marks the outermost closed folder otherwise", () => {
    expect(rowFor(root, new Set(["src"]), conn, CLIENT)).toBe("src/net/http");
  });
});
