import { useState, type FocusEvent, type KeyboardEvent } from "react";

import { Icon } from "../../../components/icon";
import type { OutlineEntry } from "../../../utils/source-lines";

function matching(entries: OutlineEntry[], query: string): OutlineEntry[] {
  const wanted = query.trim().toLowerCase();
  return entries.filter((e) => e.label.toLowerCase().includes(wanted));
}

interface Props {
  entries: OutlineEntry[];
  current: OutlineEntry | null;
  onLine: (line: number) => void;
}

export function SymbolMenu({ entries, current, onLine }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const shown = open ? matching(entries, query) : [];

  function close() {
    setOpen(false);
    setQuery("");
  }

  function jump(line: number) {
    onLine(line);
    close();
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") close();
  }

  function onBlur(e: FocusEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget)) close();
  }

  return (
    <div
      data-own-keys={open || undefined}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      className="relative min-w-0"
    >
      <button
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        title="Jump to a type or function in this file"
        className={`focus-visible:outline-sun flex h-7 max-w-full cursor-pointer items-center gap-1 rounded-md px-2 transition-colors duration-150 focus-visible:outline-2 ${open ? "bg-white/12" : "bg-white/6 hover:bg-white/12"}`}
      >
        <span className="font-code truncate">
          {current?.label ?? "Jump to..."}
        </span>
        <Icon name="chevron" className="size-3.5 shrink-0 text-white/60" />
      </button>
      {open && (
        <div className="bg-panel-side ease-snappy absolute top-full right-0 z-20 mt-1 flex max-h-[min(24rem,60vh)] w-[min(22rem,calc(var(--dock-width)-1.5rem))] flex-col rounded-lg border border-white/15 shadow-xl shadow-black/50 transition-[opacity,translate] duration-150 starting:-translate-y-1 starting:opacity-0">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && shown.length > 0) jump(shown[0].line);
            }}
            placeholder={`Filter ${entries.length} symbols`}
            aria-label="Filter the symbols"
            className="m-1.5 h-8 shrink-0 rounded-md bg-black/30 px-2.5 text-white placeholder:text-white/50 focus:outline-1 focus:-outline-offset-1 focus:outline-white/50"
          />
          <div className="min-h-0 overflow-y-auto px-1.5 pb-1.5">
            {shown.map((e) => (
              <button
                key={`${e.line}:${e.label}`}
                onClick={() => jump(e.line)}
                aria-current={e === current || undefined}
                className={`font-code flex w-full cursor-pointer items-baseline gap-3 rounded px-2 py-1 text-left hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none ${e === current ? "bg-white/8" : ""}`}
              >
                <span
                  className={`min-w-0 flex-1 truncate ${e.kind === "type" ? "text-code-type" : "text-code-function"}`}
                >
                  {e.label}
                </span>
                <span className="shrink-0 text-white/55 tabular-nums">
                  {e.line}
                </span>
              </button>
            ))}
            {shown.length === 0 && (
              <p className="px-2 py-1 text-white/65">No such symbol here</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
