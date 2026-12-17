import type {
  BuildingInfo,
  BuildingRef,
  BundleInfo,
  CitySummary,
  DistrictInfo,
  HoverInfo,
  LinkInfo,
  PathInfo,
  SelectPayload,
  Span,
} from "../types";
import {
  buildBundles,
  bundleSummary,
  bundleTitle,
  districtPairKey,
} from "./bundles";
import { scalesFor, type Scales } from "./color-modes";
import {
  buildLinks,
  heavierSideFirst,
  linkKey,
  linkSummary,
  linkTitle,
  type RawEdge,
} from "./links";

export interface RawCity {
  districts: RawDistrict[];
  dependencies: RawEdge[] | null;
  stats: RawStats;
}

interface RawSpan extends Omit<Span, "file" | "complexity"> {
  file?: string;
  complexity?: number;
}

type RawBuilding = Omit<
  BuildingInfo,
  "district_name" | "typology" | "calls" | "called_by" | "spans"
> & { spans: RawSpan[] };

function fullSpans(b: RawBuilding): Span[] {
  return b.spans.map((s) => ({
    ...s,
    file: s.file ?? b.source_file,
    complexity: s.complexity ?? 0,
  }));
}

interface RawDistrict extends Omit<
  DistrictInfo,
  "building_count" | "total_lines_of_code" | "total_methods" | "top_buildings"
> {
  buildings: RawBuilding[] | null;
}

type RawStats = Omit<
  CitySummary,
  "languages" | "cycles" | "districts" | "index"
> & {
  languages: Record<string, number> | null;
  cycles:
    | {
        id: number;
        size: number;
        namespaces: number;
        members: string[];
        reliable: boolean;
        loops?: string[][] | null;
      }[]
    | null;
};

export type EngineTarget =
  | { type: "Building" | "District"; index: number }
  | {
      type: "Link";
      index: { first_building: number; second_building: number };
    }
  | {
      type: "Bundle";
      index: { first_district: number; second_district: number };
    }
  | null
  | undefined;
export interface PathQuery {
  from_id: string;
  to_id: string;
  hops: string[];
}

export interface City {
  summary: CitySummary;
  buildings: Map<string, BuildingInfo>;
  districts: Map<string, DistrictInfo>;
  list: BuildingInfo[];
  indexOf: Map<string, number>;
  adj: Map<string, Set<string>>;
  links: Map<string, LinkInfo>;
  bundles: Map<string, BundleInfo>;
  scales: Scales;
}

const buildingSize = (b: RawBuilding) => b.num_methods * 3 + b.num_fields;

const refOf = (b: RawBuilding): BuildingRef => ({
  id: b.id,
  name: b.name,
  file: b.source_file,
});

const byCountThenName = (a: [string, number], b: [string, number]) =>
  b[1] - a[1] || a[0].localeCompare(b[0]);

export function buildCity(raw: RawCity): City {
  const refs = new Map<string, BuildingRef>();
  const districtOf = new Map<string, number>();
  raw.districts.forEach((d, i) => {
    for (const b of d.buildings ?? []) {
      refs.set(b.id, refOf(b));
      districtOf.set(b.id, i);
    }
  });

  const callees = new Map<string, string[]>();
  const callers = new Map<string, string[]>();
  const adj = new Map<string, Set<string>>();
  const append = (m: Map<string, string[]>, key: string, value: string) =>
    m.has(key) ? m.get(key)!.push(value) : m.set(key, [value]);
  const addTo = (m: Map<string, Set<string>>, key: string, value: string) =>
    m.has(key) ? m.get(key)!.add(value) : m.set(key, new Set([value]));

  for (const e of raw.dependencies ?? []) {
    if (!refs.has(e.source) || !refs.has(e.target)) continue;
    append(callees, e.source, e.target);
    append(callers, e.target, e.source);
    if (e.source === e.target) continue;
    addTo(adj, e.source, e.target);
    addTo(adj, e.target, e.source);
  }
  const refsOf = (ids: string[] | undefined) =>
    (ids ?? []).map((id) => refs.get(id)!);

  const buildings = new Map<string, BuildingInfo>();
  const districts = new Map<string, DistrictInfo>();
  const all: BuildingInfo[] = [];
  for (const d of raw.districts) {
    const list = d.buildings ?? [];
    for (const b of list) {
      const info = {
        ...b,
        fields: b.fields ?? [],
        spans: fullSpans(b),
        district_name: d.name,
        typology: d.typology,
        calls: refsOf(callees.get(b.id)),
        called_by: refsOf(callers.get(b.id)),
      };
      buildings.set(b.id, info);
      all.push(info);
    }
    districts.set(d.id, {
      id: d.id,
      name: d.name,
      typology: d.typology,
      summary: d.summary,
      tags: d.tags ?? [],
      building_count: list.length,
      total_lines_of_code: list.reduce((n, b) => n + b.lines_of_code, 0),
      total_methods: list.reduce((n, b) => n + b.num_methods, 0),
      top_buildings: list
        .map((b) => ({ ref: refOf(b), size: buildingSize(b) }))
        .sort((a, b) => b.size - a.size || a.ref.name.localeCompare(b.ref.name))
        .slice(0, 8)
        .map(({ ref }) => ref),
    });
  }

  const s = raw.stats;
  const summary: CitySummary = {
    ...s,
    skipped_dirs: s.skipped_dirs ?? [],
    languages: Object.entries(s.languages ?? {}).sort(byCountThenName),
    cycles: (s.cycles ?? [])
      .filter((c) => c.reliable && c.namespaces > 1)
      .map(({ id, size, namespaces, members, loops }) => ({
        id,
        size,
        namespaces,
        members,
        loops: loops ?? [],
      })),
    districts: [...districts.values()],
    index: [...buildings.values()].map((b) => ({
      id: b.id,
      name: b.name,
      kind: b.kind,
      district: b.district_name,
    })),
  };

  const links = buildLinks(raw.dependencies ?? [], refs);
  return {
    summary,
    buildings,
    districts,
    list: all,
    indexOf: new Map(all.map((b, i) => [b.id, i])),
    adj,
    links,
    bundles: buildBundles(links.values(), districtOf, summary.districts),
    scales: scalesFor(all),
  };
}

export function linkBetween(city: City, a: string, b: string): LinkInfo | null {
  return city.links.get(linkKey(a, b)) ?? null;
}

export function selection(city: City, t: EngineTarget): SelectPayload {
  if (t?.type === "Bundle") {
    const { first_district, second_district } = t.index;
    const bundle = city.bundles.get(
      districtPairKey(first_district, second_district),
    );
    return bundle ? { type: "Bundle", data: bundle } : { type: "None" };
  }
  if (t?.type === "Link") {
    const first = city.list[t.index.first_building]?.id ?? "";
    const second = city.list[t.index.second_building]?.id ?? "";
    const link = linkBetween(city, first, second);
    return link
      ? { type: "Link", data: heavierSideFirst(link) }
      : { type: "None" };
  }
  if (t?.type === "Building" && city.list[t.index])
    return { type: "Building", data: city.list[t.index] };
  if (t?.type === "District" && city.summary.districts[t.index])
    return { type: "District", data: city.summary.districts[t.index] };
  return { type: "None" };
}

export function hoverInfo(city: City, t: EngineTarget): HoverInfo | null {
  const s = selection(city, t);
  if (s.type === "Building")
    return {
      kind: "building",
      name: s.data.name,
      detail: `${s.data.kind}, ${s.data.num_fields} fields, ${s.data.num_methods} functions`,
    };
  if (s.type === "District")
    return {
      kind: "district",
      name: s.data.name,
      detail: `${s.data.building_count} entities, ${s.data.typology}`,
    };
  if (s.type === "Bundle")
    return {
      kind: "link",
      name: bundleTitle(s.data),
      detail: `${bundleSummary(s.data)}; click for details`,
    };
  if (s.type === "Link")
    return {
      kind: "link",
      name: linkTitle(s.data),
      detail: `${linkSummary(s.data)}; click for details`,
    };
  return null;
}

export function pathInfo(city: City, p: PathQuery): PathInfo {
  const nameOf = (id: string) => city.buildings.get(id)?.name ?? "";
  return {
    from_id: p.from_id,
    from_name: nameOf(p.from_id),
    to_id: p.to_id,
    to_name: nameOf(p.to_id),
    hops: p.hops.map(nameOf),
  };
}

export function matchRank(name: string, lowerQuery: string): number | null {
  const lowerName = name.toLowerCase();
  if (lowerName === lowerQuery) return 0;
  if (lowerName.startsWith(lowerQuery)) return 1;
  if (lowerName.includes(lowerQuery)) return 2;
  return null;
}

export function resolveSymbol(city: City, query: string): string | null {
  if (city.buildings.has(query)) return query;
  const lowerQuery = query.toLowerCase();
  let best: { id: string; rank: number } | null = null;
  for (const b of city.buildings.values()) {
    const rank = matchRank(b.name, lowerQuery);
    if (rank !== null && (!best || rank < best.rank)) best = { id: b.id, rank };
  }
  return best?.id ?? null;
}
