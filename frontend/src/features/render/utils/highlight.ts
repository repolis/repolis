import type { CycleInfo, PathInfo, SelectPayload } from "../types";
import type { Group } from "./appearance";
import { closedLoop } from "./graph";

export interface FocusedCycle {
  id: number;
  loops: string[][];
  loop: string[];
}

export interface TracedPath {
  ids: string[];
  info: PathInfo;
}

export function toggledCycle(
  cycles: CycleInfo[],
  current: FocusedCycle | null,
  id: number,
): FocusedCycle | null {
  const loops = cycles.find((c) => c.id === id)?.loops ?? [];
  if (id === current?.id || loops.length === 0) return null;
  return { id, loops, loop: loops[0] };
}

function bundleGroup(selection: SelectPayload): Group | null {
  if (selection.type !== "Bundle") return null;
  const links = selection.data.links;
  return {
    members: new Set(links.flatMap((l) => [l.a.id, l.b.id])),
    arcs: links.map((l) => ({ from: l.a.id, to: l.b.id })),
  };
}

export function highlightedGroup(
  selection: SelectPayload,
  preview: string[] | null,
): Group | null {
  if (preview) return { members: new Set(preview), arcs: [] };
  return bundleGroup(selection);
}

function linkEnds(selection: SelectPayload): string[] {
  if (selection.type !== "Link") return [];
  return [selection.data.a.id, selection.data.b.id];
}

export function highlightedPath(
  selection: SelectPayload,
  traced: TracedPath | null,
  cycle: FocusedCycle | null,
): string[] {
  if (traced) return traced.ids;
  if (cycle) return closedLoop(cycle.loop);
  return linkEnds(selection);
}
