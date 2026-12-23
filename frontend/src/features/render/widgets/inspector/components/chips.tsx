import { useState } from "react";

interface Props {
  items: string[];
  limit: number;
}

export function Chips({ items, limit }: Props) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, limit);

  return (
    <div className="flex min-w-0 flex-wrap gap-1">
      {shown.map((v, i) => (
        <span
          key={i}
          className="bg-paper/10 font-code max-w-full rounded px-1 py-0.5 text-left text-[11px] break-all text-white/85"
        >
          {v}
        </span>
      ))}
      {items.length > limit && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[11px] text-white/55 hover:text-white"
        >
          {expanded ? "show less" : `+${items.length - limit} more`}
        </button>
      )}
    </div>
  );
}
