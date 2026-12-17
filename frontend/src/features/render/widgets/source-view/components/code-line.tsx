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

function ownerTitle(owner: string | null, complexity: number | null): string {
  if (!owner) return "";
  const select = `${owner}: click to select it in the city`;
  if (complexity === null) return select;
  return `${select}; cyclomatic complexity ${complexity}`;
}

interface Props {
  line: number;
  segments: CodeSegment[];
  stripe: string | null;
  owner: string | null;
  complexity: number | null;
  owned: boolean;
  marked: boolean;
  onLine: (line: number) => void;
  onOwner: (line: number) => void;
  onOwnerHover: (line: number | null) => void;
}

export const CodeLine = memo(function CodeLine({
  line,
  segments,
  stripe,
  owner,
  complexity,
  owned,
  marked,
  onLine,
  onOwner,
  onOwnerHover,
}: Props) {
  return (
    <div
      className={`flex ${lineBackground(marked, owned)}`}
      style={{ height: LINE_HEIGHT_PX, lineHeight: `${LINE_HEIGHT_PX}px` }}
    >
      <button
        onClick={() => onLine(line)}
        title="Link to this line"
        className="sticky left-0 w-12 shrink-0 bg-gray-950 pr-2 text-right text-gray-600 select-none hover:text-gray-300"
      >
        {line}
      </button>
      <button
        onClick={() => onOwner(line)}
        onMouseEnter={() => onOwnerHover(line)}
        onMouseLeave={() => onOwnerHover(null)}
        disabled={!owner}
        title={ownerTitle(owner, complexity)}
        className="group sticky left-12 flex w-7 shrink-0 justify-end bg-gray-950 text-[10px] text-amber-400 select-none enabled:cursor-pointer"
      >
        <span className="pr-1">{complexity}</span>
        <span
          className="w-1 group-enabled:group-hover:w-1.5"
          style={{ background: stripe ?? undefined }}
          aria-hidden
        />
      </button>
      <code className="pr-4 pl-3 whitespace-pre">
        {segments.map((s, i) => (
          <span key={i} className={s.kind ? KIND_COLORS[s.kind] : undefined}>
            {s.text}
          </span>
        ))}
      </code>
    </div>
  );
});
