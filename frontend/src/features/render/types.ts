export type Smell = "god" | "brain" | "data";

export interface BuildingRef {
  id: string;
  name: string;
  file: string;
}

export interface Span {
  kind: "type" | "function";
  name: string;
  file: string;
  start_line: number;
  end_line: number;
  complexity: number;
}

export interface SourceTarget {
  file: string;
  line: number | null;
}

export interface CodeSegment {
  text: string;
  kind?: string;
}

export interface SourceFile {
  language: string;
  lines: CodeSegment[][];
}

export interface BuildingInfo {
  id: string;
  name: string;
  kind: "type" | "module" | string;
  source_file: string;
  dir: string;
  language: string;
  district_name: string;
  typology: string;
  num_fields: number;
  num_methods: number;
  lines_of_code: number;
  /** Can reach into other files than source_file. */
  spans: Span[];
  max_complexity: number;
  sum_complexity: number;
  fan_in: number;
  fan_out: number;
  /** Martin's instability: 0 depended upon, 1 depends on others. */
  instability: number;
  /** Top few percent by fan-in for this repository. */
  hub: boolean;
  commit_churn: number;
  churn_rank: number;
  last_modified: string;
  age_days: number;
  born_day: number;
  primary_author: string;
  summary: string;
  /** rule | llm | none */
  assoc_source: string;
  /** 0 when not in a cycle. */
  cycle_id: number;
  smell?: Smell;
  fields: string[];
  calls: BuildingRef[];
  called_by: BuildingRef[];
}

export interface DistrictInfo {
  id: string;
  name: string;
  typology: string;
  summary: string;
  tags: string[];
  building_count: number;
  total_lines_of_code: number;
  total_methods: number;
  top_buildings: BuildingRef[];
}

export interface IndexEntry {
  id: string;
  name: string;
  kind: string;
  district: string;
}

export interface CitySummary {
  total_buildings: number;
  total_types: number;
  total_modules: number;
  total_methods: number;
  total_files: number;
  total_loc: number;
  languages: [string, number][];
  cycles: CycleInfo[];
  history_days: number;
  first_commit: string;
  last_commit: string;
  methods_by_rule: number;
  methods_by_llm: number;
  orphans: number;
  llm_calls: number;
  refined: boolean;
  skipped_dirs: string[];
  districts: DistrictInfo[];
  index: IndexEntry[];
}

export interface CycleInfo {
  id: number;
  size: number;
  namespaces: number;
  members: string[];
  loops: string[][];
}

export interface PathInfo {
  from_id: string;
  from_name: string;
  to_id: string;
  to_name: string;
  hops: string[];
}

export interface CallPair {
  from: string;
  to: string;
  count: number;
}

export interface LinkSide {
  callCount: number;
  /** The most frequent pairs only; the rest are counted, not listed. */
  calls: CallPair[];
  fieldCount: number;
  fields: string[];
  inCycle: boolean;
}

export interface LinkInfo {
  a: BuildingRef;
  b: BuildingRef;
  aToB: LinkSide | null;
  bToA: LinkSide | null;
}

export interface BundleInfo {
  a: DistrictInfo;
  b: DistrictInfo;
  /** Each starts in district a, heaviest first. */
  links: LinkInfo[];
  callCount: number;
  fieldCount: number;
}

export interface LinkKinds {
  calls: boolean;
  types: boolean;
}

export interface HoverInfo {
  kind: string;
  name: string;
  detail: string;
}

export type SelectPayload =
  | { type: "Building"; data: BuildingInfo }
  | { type: "District"; data: DistrictInfo }
  | { type: "Link"; data: LinkInfo }
  | { type: "Bundle"; data: BundleInfo }
  | { type: "None" };

export interface FilterState {
  text: string;
  language: string;
  district: string;
  kind: string;
  min_methods: number;
  min_complexity: number;
  min_churn_pct: number;
  only_no_callers: boolean;
  only_hubs: boolean;
  only_cycles: boolean;
}
