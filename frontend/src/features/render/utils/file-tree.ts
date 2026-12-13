import type { BuildingInfo } from "../types";

export interface FolderNode {
  kind: "folder";
  path: string;
  name: string;
  children: TreeNode[];
  buildings: BuildingInfo[];
}

export interface FileNode {
  kind: "file";
  path: string;
  name: string;
  buildings: BuildingInfo[];
}

export type TreeNode = FolderNode | FileNode;

interface Draft {
  folders: Map<string, Draft>;
  files: Map<string, BuildingInfo[]>;
}

const emptyDraft = (): Draft => ({ folders: new Map(), files: new Map() });

const joinPath = (parent: string, name: string) =>
  parent ? `${parent}/${name}` : name;

const sortedKeys = (map: Map<string, unknown>) =>
  [...map.keys()].sort((a, b) => a.localeCompare(b));

function insert(root: Draft, b: BuildingInfo) {
  const parts = b.source_file.split("/").filter(Boolean);
  const fileName = parts.pop() ?? b.source_file;
  let at = root;
  for (const part of parts) {
    let next = at.folders.get(part);
    if (!next) {
      next = emptyDraft();
      at.folders.set(part, next);
    }
    at = next;
  }
  const list = at.files.get(fileName);
  if (list) list.push(b);
  else at.files.set(fileName, [b]);
}

function toFile(name: string, path: string, list: BuildingInfo[]): FileNode {
  const buildings = [...list].sort((a, b) => a.name.localeCompare(b.name));
  return { kind: "file", path, name, buildings };
}

function toFolder(draft: Draft, name: string, path: string): FolderNode {
  const folders = sortedKeys(draft.folders).map((n) =>
    compressedFolder(draft.folders.get(n)!, n, joinPath(path, n)),
  );
  const files = sortedKeys(draft.files).map((n) =>
    toFile(n, joinPath(path, n), draft.files.get(n)!),
  );
  const children: TreeNode[] = [...folders, ...files];
  return {
    kind: "folder",
    path,
    name,
    children,
    buildings: children.flatMap((c) => c.buildings),
  };
}

// A chain of folders with one child each reads as one row, as in most editors.
function compressedFolder(draft: Draft, name: string, path: string) {
  let label = name;
  let fullPath = path;
  let at = draft;
  while (at.files.size === 0 && at.folders.size === 1) {
    const childName = [...at.folders.keys()][0];
    label = `${label}/${childName}`;
    fullPath = joinPath(fullPath, childName);
    at = at.folders.get(childName)!;
  }
  return toFolder(at, label, fullPath);
}

export function buildFileTree(buildings: BuildingInfo[]): FolderNode {
  const root = emptyDraft();
  for (const b of buildings) insert(root, b);
  return toFolder(root, "", "");
}

export function isUnder(file: string, path: string): boolean {
  return file === path || file.startsWith(`${path}/`);
}

// A path rather than a node, so a focused folder from an older link still
// resolves after the tree compresses differently.
export function buildingsUnder(
  buildings: BuildingInfo[],
  path: string,
): BuildingInfo[] {
  return buildings.filter((b) => isUnder(b.source_file, path));
}

export function pathsToFile(root: FolderNode, file: string): string[] {
  const paths: string[] = [];
  let at: TreeNode | undefined = root;
  while (at?.kind === "folder") {
    at = at.children.find((c) => isUnder(file, c.path));
    if (at) paths.push(at.path);
  }
  return paths;
}

// Every level, not only the rows the tree shows, so search finds `src/net`
// inside a collapsed `src/net/http` row.
export function folderPaths(buildings: BuildingInfo[]): string[] {
  const paths = new Set<string>();
  for (const b of buildings) {
    const parts = b.source_file.split("/").filter(Boolean);
    for (let depth = 1; depth < parts.length; depth++)
      paths.add(parts.slice(0, depth).join("/"));
  }
  return [...paths].sort((a, b) => a.localeCompare(b));
}

export function fileCount(buildings: BuildingInfo[]): number {
  return new Set(buildings.map((b) => b.source_file)).size;
}

export function nodesByPath(root: FolderNode): Map<string, TreeNode> {
  const nodes = new Map<string, TreeNode>();
  const walk = (node: TreeNode) => {
    nodes.set(node.path, node);
    if (node.kind === "folder") node.children.forEach(walk);
  };
  root.children.forEach(walk);
  return nodes;
}
