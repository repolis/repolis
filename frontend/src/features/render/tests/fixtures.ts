import type { BuildingInfo, Span } from "../types";

export const widget = {
  name: "Widget",
  kind: "type",
  language: "C",
  district_name: "Core",
  num_methods: 4,
  max_complexity: 9,
  fan_in: 3,
  churn_rank: 0.5,
  hub: false,
  cycle_id: 0,
} as BuildingInfo;

export const SCALES = {
  complexity: 1,
  fanIn: 1,
  born: 1,
};

export const undirectedGraph = (pairs: [string, string][]) => {
  const adj = new Map<string, Set<string>>();
  for (const [a, b] of pairs) {
    adj.set(a, (adj.get(a) ?? new Set()).add(b));
    adj.set(b, (adj.get(b) ?? new Set()).add(a));
  }
  return adj;
};

export const inFile = (
  name: string,
  source_file: string,
  district_name = "Core",
) =>
  ({
    ...widget,
    id: `${source_file}::${name}`,
    name,
    source_file,
    district_name,
    calls: [],
    called_by: [],
  }) as BuildingInfo;

export const repoFiles = [
  inFile("Server", "src/net/http/server.go", "Network"),
  inFile("Client", "src/net/http/client.go", "Network"),
  inFile("Conn", "src/net/http/client.go", "Core"),
  inFile("Config", "src/config.go"),
  inFile("main", "main.go"),
];

export const span = (
  kind: Span["kind"],
  name: string,
  file: string,
  start_line = 1,
  end_line = 2,
): Span => ({ kind, name, file, start_line, end_line, complexity: 1 });

export const rect = {
  ...inFile("Rect", "widget.h"),
  spans: [
    span("function", "rect_make", "widget.c", 28, 32),
    span("type", "Rect", "widget.h", 12, 15),
  ],
} as BuildingInfo;

export const widgetModule = {
  ...inFile("widget.c", "widget.c"),
  kind: "module",
  spans: [span("function", "clamp", "widget.c", 35, 39)],
} as BuildingInfo;
