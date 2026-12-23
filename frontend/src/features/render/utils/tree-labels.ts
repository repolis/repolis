import type { BuildingInfo } from "../types";
import type { FolderNode } from "./file-tree";
import type { DistrictShare } from "./tree-counts";

function stem(file: string): string {
  return file.replace(/\.[^.]+$/, "");
}

// A file's module building is named after the file; repeating it is noise.
export function standInDetail(file: string, name: string): string | undefined {
  if (name === file || name === stem(file)) return undefined;
  return name;
}

export function folderTitle(node: FolderNode, spread: DistrictShare[]): string {
  const districts = spread.map((d) => `${d.name} ${d.count}`).join(", ");
  return `${node.path}: ${node.buildings.length} buildings. Districts: ${districts}`;
}

export function buildingTitle(b: BuildingInfo): string {
  return `${b.name}: ${b.kind}, ${b.num_methods} functions, district ${b.district_name}`;
}

export function plural(n: number, word: string): string {
  return `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;
}
