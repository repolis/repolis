import { useState } from "react";

import type { BuildingRef } from "../types";

interface Props {
  refs: BuildingRef[];
  limit: number;
  onPick: (id: string) => void;
  onLink?: (id: string) => void;
}

export function BuildingChips({ refs, limit, onPick, onLink }: Props) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? refs : refs.slice(0, limit);

  return (
    <div className="flex min-w-0 flex-wrap gap-1">
      {shown.map((ref, i) => (
        <span
          key={`${ref.id}-${i}`}
          className="bg-paper/10 font-code flex max-w-full rounded text-[11px] text-white/85"
        >
          <button
            onClick={() => onPick(ref.id)}
            title={`${ref.file}\nClick to fly there`}
            className="hover:bg-paper/20 rounded px-1 py-0.5 text-left break-all hover:text-white"
          >
            {ref.name}
          </button>
          {onLink && (
            <button
              onClick={() => onLink(ref.id)}
              title="Show the calls and fields behind this link"
              className="border-paper/20 text-sky-light hover:bg-paper/20 hover:text-sky-light shrink-0 rounded border-l px-1 py-0.5"
            >
              link
            </button>
          )}
        </span>
      ))}
      {refs.length > limit && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[11px] text-white/55 hover:text-white"
        >
          {expanded ? "show less" : `+${refs.length - limit} more`}
        </button>
      )}
    </div>
  );
}
