import { useState } from "react";

import type { BuildingInfo } from "../../../types";

interface Column {
  label: string;
  value: (b: BuildingInfo) => number;
}

const COLUMNS: Column[] = [
  { label: "Functions", value: (b) => b.num_methods },
  { label: "Complexity", value: (b) => b.max_complexity },
  { label: "Used by", value: (b) => b.fan_in },
  { label: "Uses", value: (b) => b.fan_out },
  { label: "Churn", value: (b) => b.commit_churn },
];

const PAGE_SIZE = 25;

interface Props {
  buildings: BuildingInfo[];
  scope: string | null;
  onPick: (id: string) => void;
}

export function TopTable({ buildings, scope, onPick }: Props) {
  const [sortColumn, setSortColumn] = useState(0);
  const [ascending, setAscending] = useState(false);
  const [shown, setShown] = useState(PAGE_SIZE);

  const value = COLUMNS[sortColumn].value;
  const rows = [...buildings]
    .sort((a, b) => (ascending ? value(a) - value(b) : value(b) - value(a)))
    .slice(0, shown);

  function sortBy(column: number) {
    if (column === sortColumn) {
      setAscending(!ascending);
    } else {
      setSortColumn(column);
      setAscending(false);
    }
  }

  return (
    <div className="border-paper/15 mt-3 min-h-0 flex-1 overflow-auto border-t pt-2">
      {scope && (
        <div className="font-code text-sky-light px-2 pt-1.5">
          only in {scope}
        </div>
      )}
      <table className="w-full text-left">
        <thead className="bg-panel sticky top-0 text-[11px] text-white/60">
          <tr>
            <th className="px-2 py-1 font-normal">Name</th>
            {COLUMNS.map((column, i) => (
              <th
                key={column.label}
                className="px-1.5 py-1 text-right font-normal whitespace-nowrap"
              >
                <button
                  onClick={() => sortBy(i)}
                  className={`cursor-pointer ${i === sortColumn ? "text-white" : "hover:text-white"}`}
                >
                  {column.label}
                  {i === sortColumn && (ascending ? " ^" : " v")}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => (
            <tr
              key={b.id}
              onClick={() => onPick(b.id)}
              className="hover:bg-paper/10 cursor-pointer text-white/90"
            >
              <td
                className="font-code max-w-48 min-w-24 truncate px-2 py-0.5"
                title={`${b.name} (${b.district_name})`}
              >
                {b.name}
              </td>
              {COLUMNS.map((column) => (
                <td
                  key={column.label}
                  className="px-1.5 text-right tabular-nums"
                >
                  {column.value(b)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {buildings.length > shown && (
        <button
          onClick={() => setShown(shown + PAGE_SIZE)}
          className="w-full cursor-pointer py-1 text-white/60 hover:text-white"
        >
          Show more ({buildings.length - shown})
        </button>
      )}
    </div>
  );
}
