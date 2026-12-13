import { useMemo, useState } from "react";

import type { CitySummary, IndexEntry } from "../types";
import { matchRank } from "../utils/city";
import { Regenerate } from "./regenerate";

const MAX_SYMBOLS = 12;
const MAX_FOLDERS = 4;
const PATH_ONLY_RANK = 3;

function folderRank(path: string, lowerQuery: string): number | null {
  const last = path.slice(path.lastIndexOf("/") + 1);
  const rank = matchRank(last, lowerQuery);
  if (rank !== null) return rank;
  return path.toLowerCase().includes(lowerQuery) ? PATH_ONLY_RANK : null;
}

function matchingFolders(folders: string[], lowerQuery: string): string[] {
  return folders
    .map((path) => ({ path, rank: folderRank(path, lowerQuery) }))
    .filter((r): r is { path: string; rank: number } => r.rank !== null)
    .sort((a, b) => a.rank - b.rank || a.path.length - b.path.length)
    .slice(0, MAX_FOLDERS)
    .map((r) => r.path);
}

interface Props {
  summary: CitySummary | null;
  folders: string[];
  busy: boolean;
  onPick: (id: string) => void;
  onFolder: (path: string) => void;
  onReset: () => void;
  onRegenerate: (level: string) => void;
}

export function SearchBar({
  summary,
  folders,
  busy,
  onPick,
  onFolder,
  onReset,
  onRegenerate,
}: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const results = useMemo<IndexEntry[]>(() => {
    if (!summary || query.trim().length < 2) return [];
    const lowerQuery = query.trim().toLowerCase();
    return summary.index
      .map((e) => ({ e, rank: matchRank(e.name, lowerQuery) }))
      .filter((r): r is { e: IndexEntry; rank: number } => r.rank !== null)
      .sort((a, b) => a.rank - b.rank || a.e.name.length - b.e.name.length)
      .slice(0, MAX_SYMBOLS)
      .map((r) => r.e);
  }, [summary, query]);

  const folderResults = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();
    return lowerQuery.length < 2 ? [] : matchingFolders(folders, lowerQuery);
  }, [folders, query]);

  function pickFolder(path: string) {
    onFolder(path);
    setOpen(false);
  }

  return (
    <div className="absolute top-4 left-4 z-50 w-[26rem] text-xs">
      <div className="flex gap-2">
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results.length > 0) {
              onPick(results[0].id);
              setOpen(false);
            } else if (e.key === "Enter" && folderResults.length > 0) {
              pickFolder(folderResults[0]);
            }
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Search symbols and folders..."
          className="flex-1 rounded border border-gray-700 bg-gray-900/95 px-2 py-1.5 text-gray-200 outline-none placeholder:text-gray-500 focus:border-gray-500"
        />
        <button
          onClick={onReset}
          title="Reset view"
          className="rounded border border-gray-700 bg-gray-900/95 px-2 py-1.5 text-gray-300 hover:border-gray-500"
        >
          Reset
        </button>
        <Regenerate busy={busy} onRun={onRegenerate} />
      </div>

      {open && (results.length > 0 || folderResults.length > 0) && (
        <div className="mt-1 max-h-72 w-72 overflow-y-auto rounded border border-gray-700 bg-gray-900/95">
          {results.map((r) => (
            <button
              key={r.id}
              className="flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left hover:bg-gray-800"
              onClick={() => {
                onPick(r.id);
                setOpen(false);
              }}
            >
              <span className="truncate font-mono text-gray-200">{r.name}</span>
              <span className="shrink-0 text-[10px] text-gray-500">
                {r.district}
              </span>
            </button>
          ))}
          {folderResults.map((path) => (
            <button
              key={path}
              className="flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left hover:bg-gray-800"
              onClick={() => pickFolder(path)}
            >
              <span className="truncate font-mono text-sky-300">{path}/</span>
              <span className="shrink-0 text-[10px] text-gray-500">folder</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
