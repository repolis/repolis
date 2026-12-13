import { describe, expect, it } from "vitest";

import { buildFileTree } from "../utils/file-tree";
import { rowKey, treeRows, type RowFilter } from "../utils/tree-rows";
import { repoFiles } from "./fixtures";

const root = buildFileTree(repoFiles);
const CLIENT = "src/net/http/client.go";
const KEEP_ALL: RowFilter = { keepNode: () => true, keepBuilding: () => true };

const keys = (open: string[], filter = KEEP_ALL) =>
  treeRows(root, new Set(open), filter).map(rowKey);

describe("treeRows", () => {
  it("shows only the top level when nothing is open", () => {
    expect(keys([])).toEqual(["src", "main.go::main"]);
  });

  it("shows a single-building file as its building", () => {
    const rows = treeRows(root, new Set(), KEEP_ALL);
    const main = rows[1];
    expect(main.kind === "building" && main.standsInFor?.path).toBe("main.go");
  });

  it("lists the buildings of an open file one level deeper", () => {
    const rows = treeRows(
      root,
      new Set(["src", "src/net/http", CLIENT]),
      KEEP_ALL,
    );
    expect(rows.map((r) => [rowKey(r), r.depth])).toEqual([
      ["src", 0],
      ["src/net/http", 1],
      [CLIENT, 2],
      [`${CLIENT}::Client`, 3],
      [`${CLIENT}::Conn`, 3],
      ["src/net/http/server.go::Server", 2],
      ["src/config.go::Config", 1],
      ["main.go::main", 0],
    ]);
  });

  it("drops what the filter rejects", () => {
    const filter: RowFilter = {
      keepNode: (n) => n.path !== "src",
      keepBuilding: () => true,
    };
    expect(keys(["src"], filter)).toEqual(["main.go::main"]);
  });
});
