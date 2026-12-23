import { memo, useEffect, useMemo, useRef } from "react";

import type { BuildingInfo, SourceFile, SourceTarget } from "../../../types";
import {
  lineRanges,
  TAB_COLUMNS,
  widestLine,
  type LineRange,
  type OwnedSpan,
} from "../../../utils/source-lines";
import { CodeBlock } from "./code-block";
import { LINE_HEIGHT_PX } from "./code-line";
import { GutterBlock } from "./gutter-block";

// A revealed line sits a third of the way down, so the code that leads into
// it is visible too.
const REVEAL_AT = 1 / 3;
const LINES_PER_BLOCK = 100;

function reveal(list: HTMLElement, line: number | null) {
  if (line === null) {
    list.scrollTop = 0;
    return;
  }
  const top = (line - 1) * LINE_HEIGHT_PX;
  const visible =
    top >= list.scrollTop &&
    top + LINE_HEIGHT_PX <= list.scrollTop + list.clientHeight;
  if (!visible) list.scrollTop = top - list.clientHeight * REVEAL_AT;
}

function lineBeingRead(list: HTMLElement, lineCount: number): number {
  if (list.scrollTop === 0) return 1;
  const offset = list.scrollTop + list.clientHeight * REVEAL_AT;
  return Math.min(Math.round(offset / LINE_HEIGHT_PX) + 1, lineCount);
}

function stripeColors(
  owners: (OwnedSpan | null)[],
  colorOf: (b: BuildingInfo) => string,
): (string | null)[] {
  const byBuilding = new Map<string, string>();
  return owners.map((owner) => {
    if (!owner) return null;
    const id = owner.building.id;
    if (!byBuilding.has(id)) byBuilding.set(id, colorOf(owner.building));
    return byBuilding.get(id)!;
  });
}

function markedIn(range: LineRange, line: number | null): number | null {
  if (line === null || line <= range.start || line > range.end) return null;
  return line;
}

interface Props {
  file: SourceFile;
  owners: (OwnedSpan | null)[];
  complexity: Map<number, number>;
  selectedId: string | null;
  target: SourceTarget;
  colorOf: (b: BuildingInfo) => string;
  onRead: (line: number) => void;
  onLine: (line: number) => void;
  onOwner: (line: number) => void;
  onOwnerHover: (line: number | null) => void;
}

export const CodeView = memo(function CodeView({
  file,
  owners,
  complexity,
  selectedId,
  target,
  colorOf,
  onRead,
  onLine,
  onOwner,
  onOwnerHover,
}: Props) {
  const list = useRef<HTMLDivElement>(null);
  const stripes = useMemo(
    () => stripeColors(owners, colorOf),
    [owners, colorOf],
  );
  const columns = useMemo(() => widestLine(file.lines), [file]);
  const lineCount = file.lines.length;
  const ranges = useMemo(
    () => lineRanges(lineCount, LINES_PER_BLOCK),
    [lineCount],
  );

  useEffect(() => {
    if (!list.current) return;
    reveal(list.current, target.line);
    onRead(target.line ?? lineBeingRead(list.current, lineCount));
  }, [file, target, lineCount, onRead]);

  return (
    // Long files have tens of thousands of nodes. Stopping the page's width
    // variables here keeps a resize from restyling every one of them.
    <div
      ref={list}
      tabIndex={0}
      role="region"
      aria-label="Code"
      onScroll={(e) => onRead(lineBeingRead(e.currentTarget, lineCount))}
      className="font-code text-code-text min-h-0 flex-1 overflow-auto text-[12.5px] transition-opacity duration-200 outline-none [--city-width:initial] [--dock-width:initial] [font-variant-ligatures:none] starting:opacity-0"
      style={{ tabSize: TAB_COLUMNS }}
    >
      {/* A sticky cell per line made long files scroll at ~20 fps. */}
      <div className="flex w-max min-w-full py-1">
        <div className="bg-panel sticky left-0 z-10 w-20 shrink-0">
          {ranges.map((range) => (
            <GutterBlock
              key={range.start}
              range={range}
              owners={owners}
              stripes={stripes}
              complexity={complexity}
              marked={markedIn(range, target.line)}
              onLine={onLine}
              onOwner={onOwner}
              onOwnerHover={onOwnerHover}
            />
          ))}
        </div>
        <div
          className="flex-1"
          style={{ minWidth: `calc(${columns}ch + 1.75rem)` }}
        >
          {ranges.map((range) => (
            <CodeBlock
              key={range.start}
              range={range}
              lines={file.lines}
              owners={owners}
              selectedId={selectedId}
              marked={markedIn(range, target.line)}
            />
          ))}
        </div>
      </div>
    </div>
  );
});
