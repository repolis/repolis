import type { BuildingInfo, CodeSegment, Span } from "../types";

export interface OwnedSpan {
  building: BuildingInfo;
  span: Span;
}

export function spansByFile(
  buildings: BuildingInfo[],
): Map<string, OwnedSpan[]> {
  const byFile = new Map<string, OwnedSpan[]>();
  for (const building of buildings)
    for (const span of building.spans) {
      const list = byFile.get(span.file) ?? [];
      list.push({ building, span });
      byFile.set(span.file, list);
    }
  return byFile;
}

function length(s: Span): number {
  return s.end_line - s.start_line;
}

// The narrowest span wins, so a function nested in a larger definition shows
// as its own building's line.
export function lineOwners(
  spans: OwnedSpan[],
  lineCount: number,
): (OwnedSpan | null)[] {
  const owners: (OwnedSpan | null)[] = new Array(lineCount).fill(null);
  const widestFirst = [...spans].sort(
    (a, b) => length(b.span) - length(a.span),
  );
  for (const owned of widestFirst) {
    const last = Math.min(owned.span.end_line, lineCount);
    for (let line = owned.span.start_line; line <= last; line++)
      owners[line - 1] = owned;
  }
  return owners;
}

export interface OutlineEntry {
  line: number;
  label: string;
  kind: Span["kind"];
  complexity: number;
}

function outlineLabel({ building, span }: OwnedSpan): string {
  if (span.kind === "type" || building.kind !== "type") return span.name;
  return `${building.name}.${span.name}`;
}

export function outlineOf(spans: OwnedSpan[]): OutlineEntry[] {
  return [...spans]
    .sort((a, b) => a.span.start_line - b.span.start_line)
    .map((owned) => ({
      line: owned.span.start_line,
      label: outlineLabel(owned),
      kind: owned.span.kind,
      complexity: owned.span.complexity,
    }));
}

export function entryAt(
  outline: OutlineEntry[],
  line: number,
): OutlineEntry | null {
  return outline.findLast((e) => e.line <= line) ?? null;
}

export const HIGH_COMPLEXITY = 10;

export function complexStarts(spans: OwnedSpan[]): Map<number, number> {
  const marks = new Map<number, number>();
  for (const { span } of spans)
    if (span.kind === "function" && span.complexity >= HIGH_COMPLEXITY)
      marks.set(span.start_line, span.complexity);
  return marks;
}

export interface LineRange {
  start: number;
  end: number;
}

export function lineRanges(count: number, size: number): LineRange[] {
  const ranges: LineRange[] = [];
  for (let start = 0; start < count; start += size)
    ranges.push({ start, end: Math.min(start + size, count) });
  return ranges;
}

export const TAB_COLUMNS = 4;

function columnsIn(segments: CodeSegment[]): number {
  let columns = 0;
  for (const { text } of segments)
    for (const char of text)
      columns += char === "\t" ? TAB_COLUMNS - (columns % TAB_COLUMNS) : 1;
  return columns;
}

export function widestLine(lines: CodeSegment[][]): number {
  return lines.reduce((most, line) => Math.max(most, columnsIn(line)), 0);
}
