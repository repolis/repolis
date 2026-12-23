import { memo } from "react";

import type { CodeSegment } from "../../../types";

export const LINE_HEIGHT_PX = 19;

const KIND_COLORS: Record<string, string> = {
  keyword: "text-code-keyword",
  type: "text-code-type",
  function: "text-code-function",
  string: "text-code-string",
  number: "text-code-number",
  comment: "text-code-comment",
  constant: "text-code-constant",
};

function lineBackground(marked: boolean, owned: boolean): string {
  if (marked) return "bg-sun/20";
  if (owned) return "bg-white/[0.045]";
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
