import { useEffect, useRef } from "react";

import type { BuildingInfo, SourceFile, SourceTarget } from "../../../types";
import type { OwnedSpan } from "../../../utils/source-lines";
import { CodeLine, LINE_HEIGHT_PX } from "./code-line";
import { GutterCell } from "./gutter-cell";

// A revealed line sits a third of the way down, so the code that leads into
// it is visible too.
const REVEAL_AT = 1 / 3;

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

interface Props {
  file: SourceFile;
  owners: (OwnedSpan | null)[];
  complexity: Map<number, number>;
  selectedId: string | null;
  target: SourceTarget;
  colorOf: (b: BuildingInfo) => string;
  onLine: (line: number) => void;
  onOwner: (line: number) => void;
  onOwnerHover: (line: number | null) => void;
}

export function CodeView({
  file,
  owners,
  complexity,
  selectedId,
  target,
  colorOf,
  onLine,
  onOwner,
  onOwnerHover,
}: Props) {
  const list = useRef<HTMLDivElement>(null);
  const stripes = stripeColors(owners, colorOf);

  useEffect(() => {
    if (list.current) reveal(list.current, target.line);
  }, [file, target]);

  return (
    <div
      ref={list}
      className="min-h-0 flex-1 overflow-auto font-mono text-[12px] [tab-size:4]"
    >
      {/* A sticky cell per line made long files scroll at ~20 fps. */}
      <div className="flex w-max min-w-full py-1">
        <div className="sticky left-0 z-10 shrink-0 bg-gray-950">
          {file.lines.map((_, i) => (
            <GutterCell
              key={i}
              line={i + 1}
              stripe={stripes[i]}
              owner={owners[i]?.building.name ?? null}
              complexity={complexity.get(i + 1) ?? null}
              onLine={onLine}
              onOwner={onOwner}
              onOwnerHover={onOwnerHover}
            />
          ))}
        </div>
        <div className="flex-1">
          {file.lines.map((segments, i) => (
            <CodeLine
              key={i}
              segments={segments}
              owned={
                selectedId !== null && owners[i]?.building.id === selectedId
              }
              marked={target.line === i + 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
