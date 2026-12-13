import { describe, expect, it } from "vitest";

import type { BuildingInfo } from "../types";
import {
  buildFileTree,
  buildingsUnder,
  pathsToFile,
  type FolderNode,
} from "../utils/file-tree";
import { countLabel, districtSpread } from "../utils/tree-counts";
import { widget } from "./fixtures";

const at = (name: string, source_file: string, district_name = "Core") =>
  ({
    ...widget,
    id: `${source_file}::${name}`,
    name,
    source_file,
    district_name,
  }) as BuildingInfo;

const city = [
  at("Server", "src/net/http/server.go", "Network"),
  at("Client", "src/net/http/client.go", "Network"),
  at("Conn", "src/net/http/client.go", "Core"),
  at("Config", "src/config.go"),
  at("main", "main.go"),
];

const labels = (folder: FolderNode) => folder.children.map((c) => c.name);

describe("buildFileTree", () => {
  it("lists folders before files, each by name", () => {
    expect(labels(buildFileTree(city))).toEqual(["src", "main.go"]);
  });

  it("collapses a chain of single folders into one row", () => {
    const src = buildFileTree(city).children[0] as FolderNode;
    expect(labels(src)).toEqual(["net/http", "config.go"]);
    expect(src.children[0].path).toBe("src/net/http");
  });

  it("keeps every building of a file under it, by name", () => {
    const tree = buildFileTree(city);
    const http = (tree.children[0] as FolderNode).children[0] as FolderNode;
    const client = http.children[0];
    expect(client.buildings.map((b) => b.name)).toEqual(["Client", "Conn"]);
  });

  it("counts every building below a folder", () => {
    expect(buildFileTree(city).children[0].buildings).toHaveLength(4);
  });
});

describe("pathsToFile", () => {
  it("opens each folder and the file on the way down", () => {
    expect(pathsToFile(buildFileTree(city), "src/net/http/client.go")).toEqual([
      "src",
      "src/net/http",
      "src/net/http/client.go",
    ]);
  });

  it("does not treat a name prefix as a parent folder", () => {
    const tree = buildFileTree([
      at("A", "src/core/a.go"),
      at("B", "src/co.go"),
    ]);
    expect(pathsToFile(tree, "src/co.go")).toEqual(["src", "src/co.go"]);
  });
});

describe("buildingsUnder", () => {
  it("resolves a folder that is only part of a collapsed row", () => {
    expect(buildingsUnder(city, "src/net").map((b) => b.name)).toEqual([
      "Server",
      "Client",
      "Conn",
    ]);
  });

  it("resolves a single file", () => {
    expect(buildingsUnder(city, "main.go")).toHaveLength(1);
  });
});

describe("districtSpread", () => {
  it("counts the districts a folder is spread over", () => {
    expect(districtSpread(buildingsUnder(city, "src/net"))).toHaveLength(2);
  });
});

describe("countLabel", () => {
  it("shows a bare total when nothing is hidden", () => {
    expect(countLabel(5, 5)).toBe("5");
  });

  it("shows shown over total when some are hidden", () => {
    expect(countLabel(1, 5)).toBe("1/5");
  });
});
