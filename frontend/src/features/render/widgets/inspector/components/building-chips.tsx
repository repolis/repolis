import { useState } from "react";

import type { BuildingRef } from "../../../types";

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
          className="flex max-w-full rounded bg-gray-800 font-mono text-[10px] text-gray-300"
        >
          <button
            onClick={() => onPick(ref.id)}
            title={`${ref.file}\nClick to fly there`}
            className="rounded px-1 py-0.5 text-left break-all hover:bg-gray-700 hover:text-white"
          >
            {ref.name}
          </button>
          {onLink && (
            <button
              onClick={() => onLink(ref.id)}
              title="Show the calls and fields behind this link"
              className="shrink-0 rounded border-l border-gray-700 px-1 py-0.5 text-sky-400 hover:bg-gray-700 hover:text-sky-300"
            >
              link
            </button>
          )}
        </span>
      ))}
      {refs.length > limit && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[10px] text-gray-500 hover:text-gray-300"
        >
          {expanded ? "show less" : `+${refs.length - limit} more`}
        </button>
      )}
    </div>
  );
}
