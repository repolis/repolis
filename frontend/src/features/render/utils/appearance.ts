import type { BuildingInfo, FilterState } from "../types";
import type { City } from "./city";
import { colorMode } from "./color-modes";
import { groundRgb } from "./colors";
import { isVisible } from "./filter";

const NORMAL = 0;
const DIM = 1;
const BRIGHT = 2;
const FADED = 3;

export interface ArcEnds {
  from: string;
  to: string;
}

export interface Group {
  members: Set<string>;
  arcs: ArcEnds[];
}

export interface View {
  mode: string;
  filter: FilterState;
  timeline: number | null;
  selectedId: string | null;
  path: string[];
  group: Group | null;
  scope: Set<string> | null;
}

function cycleArcs(city: City, states: Uint8Array): ArcEnds[] {
  const shown = (id: string) => {
    const index = city.indexOf.get(id);
    return index !== undefined && states[index] !== FADED;
  };
  const arcs: ArcEnds[] = [];
  for (const b of city.list) {
    if (b.cycle_id === 0 || !shown(b.id)) continue;
    for (const neighbour of city.adj.get(b.id) ?? []) {
      const countedOnce = b.id < neighbour;
      const sameCycle = city.buildings.get(neighbour)?.cycle_id === b.cycle_id;
      if (countedOnce && sameCycle && shown(neighbour))
        arcs.push({ from: b.id, to: neighbour });
    }
  }
  return arcs;
}

function boundaryArcs(city: City, scope: Set<string>): ArcEnds[] {
  const arcs: ArcEnds[] = [];
  for (const id of scope)
    for (const neighbour of city.adj.get(id) ?? [])
      if (!scope.has(neighbour)) arcs.push({ from: id, to: neighbour });
  return arcs;
}

// What lights up besides the selection itself: its neighbours, or the
// buildings just outside a focused folder that it talks to.
function relatedTo(city: City, v: View): Set<string> {
  if (v.selectedId) return city.adj.get(v.selectedId) ?? new Set();
  if (v.scope) return new Set(boundaryArcs(city, v.scope).map((a) => a.to));
  return new Set();
}

// Colour is kept inside a focused folder (NORMAL, not BRIGHT) so the colour
// mode still answers which part of it is hot.
function stateOf(
  b: BuildingInfo,
  v: View,
  onPath: Set<string>,
  related: Set<string>,
): number {
  // Faded rather than gone: the timeline is for watching it get built.
  if (!isVisible(b, v.filter, v.timeline)) return FADED;
  if (onPath.size > 0) return onPath.has(b.id) ? BRIGHT : DIM;
  if (v.group) return v.group.members.has(b.id) ? BRIGHT : DIM;
  if (v.selectedId) {
    if (b.id === v.selectedId) return BRIGHT;
    return related.has(b.id) ? NORMAL : DIM;
  }
  if (v.scope) return v.scope.has(b.id) || related.has(b.id) ? NORMAL : DIM;
  return NORMAL;
}

// The path replaces the neighbour highlight; both at once hides the answer.
function highlightedArcs(
  city: City,
  v: View,
  related: Set<string>,
  states: Uint8Array,
): ArcEnds[] {
  if (v.path.length > 0)
    return v.path.slice(1).map((id, i) => ({ from: v.path[i], to: id }));
  if (v.group) return v.group.arcs;
  if (v.selectedId)
    return [...related].map((id) => ({ from: v.selectedId!, to: id }));
  if (v.scope) return boundaryArcs(city, v.scope);
  if (v.filter.only_cycles) return cycleArcs(city, states);
  return [];
}

export function computeAppearance(city: City, v: View) {
  const { color } = colorMode(v.mode);
  const colors = new Float32Array(city.list.length * 3);
  const states = new Uint8Array(city.list.length);
  const onPath = new Set(v.path);
  const related = relatedTo(city, v);

  city.list.forEach((b, i) => {
    colors.set(color(b, city.scales), i * 3);
    states[i] = stateOf(b, v, onPath, related);
  });

  const arcs = highlightedArcs(city, v, related, states);
  const links = new Uint32Array(
    arcs
      .flatMap(({ from, to }) => [from, to])
      .map((id) => city.indexOf.get(id) ?? 0),
  );

  const grounds = new Float32Array(
    city.summary.districts.flatMap((d) => groundRgb(d.typology)),
  );
  return { colors, states, grounds, links };
}

// The engine builds the see-through material when a building first wears it,
// and that freezes the page for half a second. Better under the loader.
export function rehearsed(states: Uint8Array): Uint8Array {
  const withFaded = states.slice();
  withFaded[0] = FADED;
  return withFaded;
}
