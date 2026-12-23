import type {
  BuildingInfo,
  CitySummary,
  FilterState,
  PathInfo,
  SelectPayload,
} from "../types";
import { bundleSummary, bundleTitle } from "./bundles";
import { cityDate } from "./dates";
import { activeFilters, EMPTY_FILTER, visibleBuildings } from "./filter";
import { linkSummary, linkTitle } from "./links";
import { plural } from "./tree-labels";

export interface StatusLine {
  small: string;
  big: string;
}

interface History {
  date: string;
  standing: number;
  total: number;
}

interface Filtered {
  filters: number;
  matching: number;
  total: number;
}

export interface StatusInput {
  loading: string | null;
  error: string | null;
  anchorName: string | null;
  path: PathInfo | null;
  cycleSize: number | null;
  history: History | null;
  filtered: Filtered | null;
  selection: SelectPayload;
  cycles: number;
}

export function historyAt(
  summary: CitySummary,
  buildings: BuildingInfo[],
  day: number | null,
): History | null {
  if (day === null) return null;
  return {
    date: cityDate(summary, day),
    standing: visibleBuildings(buildings, EMPTY_FILTER, day).length,
    total: buildings.length,
  };
}

export function filteredBy(
  filter: FilterState,
  buildings: BuildingInfo[],
): Filtered | null {
  const filters = activeFilters(filter);
  if (filters === 0) return null;
  return {
    filters,
    matching: visibleBuildings(buildings, filter, null).length,
    total: buildings.length,
  };
}

function dependents(count: number): string {
  if (count === 0) return "Nothing else in the code depends on it";
  if (count === 1) return "1 part of the code depends on it";
  return `${count} parts of the code depend on it`;
}

function pathLine(path: PathInfo): StatusLine {
  if (path.hops.length === 0)
    return {
      small: "No dependency path",
      big: `${path.from_name} does not reach ${path.to_name}`,
    };
  return {
    small: plural(path.hops.length - 1, "hop"),
    big: path.hops.join(" -> "),
  };
}

function selectionLine(selection: SelectPayload): StatusLine | null {
  switch (selection.type) {
    case "Building":
      return {
        small: selection.data.district_name,
        big: dependents(selection.data.fan_in),
      };
    case "District":
      return {
        small: "District",
        big: `${selection.data.building_count} buildings, ${selection.data.total_methods} functions`,
      };
    case "Link":
      return {
        small: linkTitle(selection.data),
        big: linkSummary(selection.data),
      };
    case "Bundle":
      return {
        small: bundleTitle(selection.data),
        big: bundleSummary(selection.data),
      };
    default:
      return null;
  }
}

function idleLine(cycles: number): StatusLine {
  return {
    small:
      cycles > 0 ? `${plural(cycles, "cycle")} found` : "No dependency cycles",
    big: "Click a building to see what depends on it",
  };
}

export function statusLine(s: StatusInput): StatusLine {
  if (s.loading) return { small: "Building the city", big: s.loading };
  if (s.error) return { small: "The city was not updated", big: s.error };
  if (s.path) return pathLine(s.path);
  if (s.anchorName)
    return {
      small: `Path from ${s.anchorName}`,
      big: "Pick the second building",
    };
  if (s.cycleSize !== null)
    return {
      small: `Cycle of ${s.cycleSize}`,
      big: "Each one needs the next, all the way around",
    };
  const selected = selectionLine(s.selection);
  if (selected) return selected;
  if (s.history)
    return {
      small: `The city on ${s.history.date}`,
      big: `${s.history.standing} of ${s.history.total} buildings stood here then`,
    };
  if (s.filtered)
    return {
      small: `${plural(s.filtered.filters, "filter")} on`,
      big: `${s.filtered.matching} of ${s.filtered.total} buildings match`,
    };
  return idleLine(s.cycles);
}
