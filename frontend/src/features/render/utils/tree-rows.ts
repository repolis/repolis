import type { BuildingInfo } from "../types";
import type { FileNode, FolderNode, TreeNode } from "./file-tree";

export type RowItem =
  | { kind: "folder"; node: FolderNode; depth: number }
  | { kind: "file"; node: FileNode; depth: number }
  | {
      kind: "building";
      building: BuildingInfo;
      depth: number;
      standsInFor: FileNode | null;
    };

export interface RowFilter {
  keepNode: (node: TreeNode) => boolean;
  keepBuilding: (b: BuildingInfo) => boolean;
}

// Flat, so each row can be memoised on its own props: a timeline step then
// re-renders the few rows whose counts changed, not the whole open tree.
export function treeRows(
  root: FolderNode,
  open: Set<string>,
  filter: RowFilter,
): RowItem[] {
  const rows: RowItem[] = [];
  const addFile = (node: FileNode, depth: number) => {
    if (node.buildings.length === 1) {
      const building = node.buildings[0];
      if (filter.keepBuilding(building))
        rows.push({ kind: "building", building, depth, standsInFor: node });
      return;
    }
    rows.push({ kind: "file", node, depth });
    if (!open.has(node.path)) return;
    for (const building of node.buildings)
      if (filter.keepBuilding(building))
        rows.push({
          kind: "building",
          building,
          depth: depth + 1,
          standsInFor: null,
        });
  };
  const addFolder = (folder: FolderNode, depth: number) => {
    for (const child of folder.children) {
      if (!filter.keepNode(child)) continue;
      if (child.kind === "file") {
        addFile(child, depth);
        continue;
      }
      rows.push({ kind: "folder", node: child, depth });
      if (open.has(child.path)) addFolder(child, depth + 1);
    }
  };
  addFolder(root, 0);
  return rows;
}

export function rowKey(row: RowItem): string {
  return row.kind === "building" ? row.building.id : row.node.path;
}
