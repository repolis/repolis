import {
  useMemo,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type Ref,
} from "react";

import type { CitySummary, IndexEntry } from "../types";
import { matchRank } from "../utils/city";
import { Icon } from "./icon";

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
  summary: CitySummary;
  folders: string[];
  inputRef: Ref<HTMLInputElement>;
  onPick: (id: string) => void;
  onFolder: (path: string) => void;
}

export function SearchBar({
  summary,
  folders,
  inputRef,
  onPick,
  onFolder,
}: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const results = useMemo<IndexEntry[]>(() => {
    if (query.trim().length < 2) return [];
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

  const nothing =
    query.trim().length >= 2 &&
    results.length === 0 &&
    folderResults.length === 0;

  function finish(focused: EventTarget) {
    setQuery("");
    if (focused instanceof HTMLElement) focused.blur();
  }

  function pickFirst(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter") return;
    e.stopPropagation();
    if (results.length > 0) onPick(results[0].id);
    else if (folderResults.length > 0) onFolder(folderResults[0]);
    finish(e.currentTarget);
  }

  function closeOnEscape(e: KeyboardEvent) {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    finish(e.target);
  }

  function closeOnLeave(e: FocusEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }

  return (
    <div
      data-own-keys
      onKeyDown={closeOnEscape}
      onBlur={closeOnLeave}
      className="relative w-full text-sm"
    >
      <div className="relative">
        <Icon
          name="search"
          className="text-panel/65 absolute top-2.5 left-3 size-5"
        />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={pickFirst}
          placeholder="Type / to search"
          className="bg-paper text-panel shadow-edge placeholder:text-panel/45 rounded-tile font-body h-10 w-full pr-4 pl-10 text-[15px] outline-none"
        />
      </div>

      {open && (results.length > 0 || folderResults.length > 0 || nothing) && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="bg-paper text-panel rounded-card ease-snappy shadow-panel/40 absolute inset-x-0 top-full mt-1.5 max-h-80 overflow-y-auto p-1.5 shadow-xl transition-[opacity,translate] duration-150 starting:-translate-y-1 starting:opacity-0"
        >
          {nothing && <div className="px-2.5 py-2 opacity-70">No matches</div>}
          {results.map((r) => (
            <button
              key={r.id}
              className="hover:bg-panel/8 focus-visible:bg-panel/8 flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left"
              onClick={() => {
                setQuery("");
                onPick(r.id);
              }}
            >
              <span className="truncate">{r.name}</span>
              <span className="shrink-0 text-xs opacity-65">{r.district}</span>
            </button>
          ))}
          {folderResults.map((path) => (
            <button
              key={path}
              className="hover:bg-panel/8 focus-visible:bg-panel/8 flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left"
              onClick={() => {
                setQuery("");
                onFolder(path);
              }}
            >
              <span className="font-code truncate">{path}/</span>
              <span className="shrink-0 text-xs opacity-65">folder</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
