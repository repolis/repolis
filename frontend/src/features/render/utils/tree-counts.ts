import type { BuildingInfo } from "../types";
import type { Scales } from "./color-modes";
import type { FolderNode, TreeNode } from "./file-tree";

export interface DistrictShare {
  name: string;
  typology: string;
  count: number;
}

// One pass per filter change instead of one per row per render.
export function shownCounts(
  root: FolderNode,
  visible: Set<string>,
): Map<string, number> {
  const counts = new Map<string, number>();
  const count = (node: TreeNode): number => {
    const shown =
      node.kind === "file"
        ? node.buildings.filter((b) => visible.has(b.id)).length
        : node.children.reduce((sum, child) => sum + count(child), 0);
    counts.set(node.path, shown);
    return shown;
  };
  count(root);
  return counts;
}

export function countLabel(shown: number, total: number): string {
  return shown === total ? String(total) : `${shown}/${total}`;
}

export function districtSpread(buildings: BuildingInfo[]): DistrictShare[] {
  const byName = new Map<string, DistrictShare>();
  for (const b of buildings) {
    const share = byName.get(b.district_name);
    if (share) share.count++;
    else
      byName.set(b.district_name, {
        name: b.district_name,
        typology: b.typology,
        count: 1,
      });
  }
  return [...byName.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}

// The worst building, not the mean: one hot file is the answer to "where".
export function hottestLevel(
  buildings: BuildingInfo[],
  level: (b: BuildingInfo, s: Scales) => number | null,
  scales: Scales,
): number | null {
  let hottest: number | null = null;
  for (const b of buildings) {
    const value = level(b, scales);
    if (value !== null && (hottest === null || value > hottest))
      hottest = value;
  }
  return hottest;
}
