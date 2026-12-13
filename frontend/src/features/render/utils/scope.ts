import type { BuildingInfo, BuildingRef } from "../types";

export interface ScopeSummary {
  count: number;
  uses: number;
  usedBy: number;
}

function outside(refs: BuildingRef[], inside: Set<string>, into: Set<string>) {
  for (const ref of refs) if (!inside.has(ref.id)) into.add(ref.id);
}

export function scopeSummary(buildings: BuildingInfo[]): ScopeSummary {
  const inside = new Set(buildings.map((b) => b.id));
  const uses = new Set<string>();
  const usedBy = new Set<string>();
  for (const b of buildings) {
    outside(b.calls, inside, uses);
    outside(b.called_by, inside, usedBy);
  }
  return { count: buildings.length, uses: uses.size, usedBy: usedBy.size };
}
