import type { BuildingInfo } from "../types";

export const METER_SEGMENTS = 24;

export interface Ranks {
  fanIn: number[];
  fanOut: number[];
  complexity: number[];
  instability: number[];
}

function sortedBy(
  buildings: BuildingInfo[],
  pick: (b: BuildingInfo) => number,
): number[] {
  return buildings.map(pick).sort((a, b) => a - b);
}

export function ranksFor(buildings: BuildingInfo[]): Ranks {
  return {
    fanIn: sortedBy(buildings, (b) => b.fan_in),
    fanOut: sortedBy(buildings, (b) => b.fan_out),
    complexity: sortedBy(buildings, (b) => b.max_complexity),
    instability: sortedBy(buildings, (b) => b.instability),
  };
}

export function shareBelow(sorted: number[], value: number): number {
  if (sorted.length === 0) return 0;
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (sorted[middle] < value) low = middle + 1;
    else high = middle;
  }
  return low / sorted.length;
}

export function filledSegments(share: number): number {
  const clamped = Math.min(Math.max(share, 0), 1);
  return Math.ceil(clamped * METER_SEGMENTS);
}
