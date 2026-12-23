import type { BuildingInfo } from "../types";
import { leaderValue } from "../utils/leaders";

interface Props {
  title: string;
  mode: string;
  buildings: BuildingInfo[];
  selectedId: string | null;
  seen: Set<string>;
  onPick: (id: string) => void;
}

export function LeadersList({
  title,
  mode,
  buildings,
  selectedId,
  seen,
  onPick,
}: Props) {
  if (buildings.length === 0) return null;
  return (
    <nav
      aria-label={title}
      className="font-label tracking-label w-64 pt-2.5 text-white uppercase"
    >
      <h2 className="border-paper/55 mb-3 border-b pb-3 text-sm">{title}</h2>
      {buildings.map((b) => {
        const done = seen.has(b.id) && b.id !== selectedId;
        return (
          <button
            key={b.id}
            onClick={() => onPick(b.id)}
            className={`ease-snappy block w-full cursor-pointer py-1 text-left transition-transform duration-150 motion-safe:hover:translate-x-1 ${done ? "opacity-55" : ""}`}
          >
            <span
              className={`block truncate text-[19px] tracking-normal normal-case ${b.id === selectedId ? "text-sun" : ""}`}
            >
              {b.name}
              {done && (
                <span className="ml-2 align-middle text-[11px]">seen</span>
              )}
            </span>
            <span className="block truncate text-xs tracking-normal normal-case opacity-85">
              {leaderValue(mode, b)}, {b.district_name}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
