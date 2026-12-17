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
  stripe: string | null;
  owner: string | null;
  complexity: number | null;
  onLine: (line: number) => void;
  onOwner: (line: number) => void;
  onOwnerHover: (line: number | null) => void;
}

export const GutterCell = memo(function GutterCell({
  line,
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
        onClick={() => onLine(line)}
        title="Link to this line"
        className="w-12 shrink-0 pr-2 text-right text-gray-600 select-none hover:text-gray-300"
      >
        {line}
      </button>
      <button
        onClick={() => onOwner(line)}
        onMouseEnter={() => onOwnerHover(line)}
        onMouseLeave={() => onOwnerHover(null)}
        disabled={!owner}
        title={ownerTitle(owner, complexity)}
        className="group flex w-7 shrink-0 justify-end text-[10px] text-amber-400 select-none enabled:cursor-pointer"
      >
        <span className="pr-1">{complexity}</span>
        <span
          className="w-1 group-enabled:group-hover:w-1.5"
          style={{ background: stripe ?? undefined }}
          aria-hidden
        />
      </button>
    </div>
  );
});
