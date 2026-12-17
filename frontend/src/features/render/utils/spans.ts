import type { BuildingInfo, SourceTarget, Span } from "../types";

export function functionNames(spans: Span[]): string[] {
  return spans
    .filter((s) => s.kind === "function")
    .map((s) => s.name)
    .sort();
}

export function sourceTarget(b: BuildingInfo): SourceTarget {
  const inOwnFile = b.spans.filter((s) => s.file === b.source_file);
  if (inOwnFile.length === 0) return { file: b.source_file, line: null };
  return {
    file: b.source_file,
    line: Math.min(...inOwnFile.map((s) => s.start_line)),
  };
}

export interface FilePart {
  file: string;
  count: number;
  firstLine: number;
}

export function filesOf(b: BuildingInfo): FilePart[] {
  const parts = new Map<string, FilePart>();
  for (const s of b.spans) {
    const part = parts.get(s.file);
    if (part) {
      part.count++;
      part.firstLine = Math.min(part.firstLine, s.start_line);
    } else
      parts.set(s.file, { file: s.file, count: 1, firstLine: s.start_line });
  }
  return [...parts.values()].sort((a, b) => a.file.localeCompare(b.file));
}
