import { memo } from "react";

import type { CodeSegment } from "../../../types";

export const LINE_HEIGHT_PX = 18;

const KIND_COLORS: Record<string, string> = {
  keyword: "text-sky-300",
  type: "text-teal-300",
  function: "text-amber-200",
  string: "text-lime-300",
  number: "text-orange-300",
  comment: "text-gray-500",
  constant: "text-rose-300",
};

function lineBackground(marked: boolean, owned: boolean): string {
  if (marked) return "bg-sky-400/20";
  if (owned) return "bg-white/[0.06]";
  return "";
}

interface Props {
  segments: CodeSegment[];
  owned: boolean;
  marked: boolean;
}

export const CodeLine = memo(function CodeLine({
  segments,
  owned,
  marked,
}: Props) {
  return (
    <div
      className={lineBackground(marked, owned)}
      style={{ height: LINE_HEIGHT_PX, lineHeight: `${LINE_HEIGHT_PX}px` }}
    >
      <code className="block pr-4 pl-3 whitespace-pre">
        {segments.map((s, i) => (
          <span key={i} className={s.kind ? KIND_COLORS[s.kind] : undefined}>
            {s.text}
          </span>
        ))}
      </code>
    </div>
  );
});
