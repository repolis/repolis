import type { BuildingInfo } from "../types";
import type { ColorMode, Scales } from "./color-modes";
import { SMELL_LABELS } from "./colors";
import { formatAge } from "./dates";

const TITLES: Record<string, string> = {
  complexity: "Most complex",
  age: "Edited lately",
  churn: "Most edited",
  fanin: "Most depended on",
  instability: "Least stable",
  smells: "Smells",
  born: "Newest",
};

export function leaderTitle(modeId: string): string {
  return TITLES[modeId] ?? "Largest";
}

function score(mode: ColorMode, b: BuildingInfo, scales: Scales): number {
  if (mode.level) return mode.level(b, scales) ?? -1;
  if (mode.id === "smells") return b.smell ? 1 : 0;
  return 0;
}

export function leaders(
  buildings: BuildingInfo[],
  mode: ColorMode,
  scales: Scales,
  count: number,
): BuildingInfo[] {
  return buildings
    .map((b) => ({ b, score: score(mode, b, scales) }))
    .sort((x, y) => y.score - x.score || y.b.lines_of_code - x.b.lines_of_code)
    .slice(0, count)
    .map((x) => x.b);
}

export function leaderValue(modeId: string, b: BuildingInfo): string {
  switch (modeId) {
    case "complexity":
      return `complexity ${b.max_complexity}`;
    case "age":
      return `edited ${formatAge(b)}`;
    case "churn":
      return `${b.commit_churn} commits`;
    case "fanin":
      return `used by ${b.fan_in}`;
    case "instability":
      return `instability ${b.instability.toFixed(2)}`;
    case "smells":
      return b.smell ? SMELL_LABELS[b.smell] : "no smell";
    default:
      return `${b.lines_of_code.toLocaleString("en-US")} lines`;
  }
}
