import { pathsToFile, type FolderNode } from "./file-tree";

export function withPaths(open: Set<string>, paths: string[]): Set<string> {
  if (paths.every((p) => open.has(p))) return open;
  return new Set([...open, ...paths]);
}

export function toggled(open: Set<string>, path: string): Set<string> {
  const next = new Set(open);
  if (!next.delete(path)) next.add(path);
  return next;
}

export function initiallyOpen(
  root: FolderNode,
  paths: (string | null)[],
): Set<string> {
  const open = new Set<string>();
  const only = root.children.length === 1 ? root.children[0] : null;
  if (only?.kind === "folder") open.add(only.path);
  for (const path of paths)
    if (path) for (const p of pathsToFile(root, path)) open.add(p);
  return open;
}

// A building hovered in the city marks its own row when every folder above
// it is open, otherwise the outermost closed one, which is what shows.
export function rowFor(
  root: FolderNode,
  open: Set<string>,
  buildingId: string,
  file: string,
): string {
  const closed = pathsToFile(root, file).find((p) => !open.has(p));
  return closed ?? buildingId;
}
