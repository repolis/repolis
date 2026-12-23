import { memo } from "react";

import { LINE_HEIGHT_PX } from "./code-line";

function ownerTitle(owner: string | null, complexity: number | null): string {
  if (!owner) return "";
  const select = `${owner}: click to select it in the city`;
  if (complexity === null) return select;
  return `${select}; cyclomatic complexity ${complexity}`;
}

interface Props {
  line: number;
  marked: boolean;
  stripe: string | null;
  owner: string | null;
  complexity: number | null;
  onLine: (line: number) => void;
  onOwner: (line: number) => void;
  onOwnerHover: (line: number | null) => void;
}

export const GutterCell = memo(function GutterCell({
  line,
  marked,
  stripe,
  owner,
  complexity,
  onLine,
  onOwner,
  onOwnerHover,
}: Props) {
  return (
    <div
      className="flex"
      style={{ height: LINE_HEIGHT_PX, lineHeight: `${LINE_HEIGHT_PX}px` }}
    >
      <button
        tabIndex={-1}
        onClick={() => onLine(line)}
        title="Link to this line"
        className={`w-12 shrink-0 cursor-pointer pr-2 text-right select-none hover:text-white ${marked ? "text-white" : "text-white/45"}`}
      >
        {line}
      </button>
      <button
        tabIndex={-1}
        onClick={() => onOwner(line)}
        onMouseEnter={() => onOwnerHover(line)}
        onMouseLeave={() => onOwnerHover(null)}
        disabled={!owner}
        title={ownerTitle(owner, complexity)}
        className="group text-sun flex w-8 shrink-0 justify-end text-[11px] select-none enabled:cursor-pointer"
      >
        <span className="pr-1.5">{complexity}</span>
        <span
          className="w-1 group-enabled:group-hover:w-1.5"
          style={{ background: stripe ?? undefined }}
          aria-hidden
        />
      </button>
    </div>
  );
});
