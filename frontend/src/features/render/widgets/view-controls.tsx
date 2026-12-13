import { useState, type ReactNode } from "react";

import { KindChip } from "../components/kind-chip";
import { ToggleChip } from "../components/toggle-chip";
import type { CitySummary, FilterState, LinkKinds } from "../types";
import { COLOR_MODES } from "../utils/color-modes";
import { EMPTY_FILTER } from "../utils/filter";

const FILTER_HELP =
  'Buildings that do not match fade out rather than disappear, so a match is still read in context. "No callers" is a question, not a verdict: a library\'s whole public surface has none.';

function activeCount(f: FilterState): number {
  return (Object.keys(EMPTY_FILTER) as (keyof FilterState)[]).filter(
    (k) => k !== "text" && f[k] !== EMPTY_FILTER[k],
  ).length;
}

// One at a time: both stacked under the controls run off the screen.
export type SidePanel = "table" | "files";

interface Props {
  summary: CitySummary | null;
  mode: string;
  filter: FilterState;
  links: boolean;
  kinds: LinkKinds;
  panel: SidePanel | null;
  onMode: (m: string) => void;
  onFilter: (f: FilterState) => void;
  onLinks: (on: boolean) => void;
  onKinds: (kinds: LinkKinds) => void;
  onPanel: (panel: SidePanel | null) => void;
  children?: ReactNode;
}

export function ViewControls({
  summary,
  mode,
  filter,
  links,
  kinds,
  panel,
  onMode,
  onFilter,
  onLinks,
  onKinds,
  onPanel,
  children,
}: Props) {
  const [open, setOpen] = useState(false);
  if (!summary) return null;

  const n = activeCount(filter);
  const set = (patch: Partial<FilterState>) =>
    onFilter({ ...filter, ...patch });
  const toggle = (k: keyof FilterState) =>
    set({ [k]: !filter[k] } as Partial<FilterState>);
  const togglePanel = (p: SidePanel) => onPanel(panel === p ? null : p);

  return (
    <div className="absolute top-14 left-4 z-40 flex max-h-[calc(100vh-6.5rem)] w-[26rem] flex-col text-xs">
      <div className="flex shrink-0 items-center gap-2 rounded border border-gray-700 bg-gray-900/95 px-2 py-1.5">
        <span className="text-gray-500">Colour</span>
        <select
          value={mode}
          onChange={(e) => onMode(e.target.value)}
          className="flex-1 rounded border border-gray-700 bg-gray-900 px-1 py-0.5 text-gray-200 outline-none"
        >
          {COLOR_MODES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
        <button
          onClick={() => setOpen(!open)}
          className="rounded border border-gray-700 px-1.5 py-0.5 text-gray-300 hover:border-gray-500"
        >
          Filter{n > 0 ? ` (${n})` : ""}
        </button>
        {n > 0 && (
          <button
            onClick={() => onFilter(EMPTY_FILTER)}
            className="text-gray-500 hover:text-gray-200"
            title="Clear all filters"
          >
            x
          </button>
        )}
        <ToggleChip on={links} label="Links" onClick={() => onLinks(!links)} />
        {links && (
          <>
            <KindChip
              on={kinds.calls}
              label="calls"
              arcColor="bg-sky-400"
              title="Arcs where one calls the other"
              onClick={() => onKinds({ ...kinds, calls: !kinds.calls })}
            />
            <KindChip
              on={kinds.types}
              label="types"
              arcColor="bg-emerald-400"
              title="Arcs where one has a field of the other's type"
              onClick={() => onKinds({ ...kinds, types: !kinds.types })}
            />
          </>
        )}
        <ToggleChip
          on={panel === "files"}
          label="Files"
          onClick={() => togglePanel("files")}
        />
        <ToggleChip
          on={panel === "table"}
          label="Table"
          onClick={() => togglePanel("table")}
        />
      </div>

      {open && (
        <div className="mt-1 flex shrink-0 flex-col gap-2 rounded border border-gray-700 bg-gray-900/95 p-2.5">
          <div className="flex flex-wrap items-center gap-1">
            <span className="w-16 text-gray-500">Shape</span>
            <ToggleChip
              on={filter.kind === "type"}
              label="types"
              onClick={() =>
                set({ kind: filter.kind === "type" ? "" : "type" })
              }
            />
            <ToggleChip
              on={filter.kind === "module"}
              label="modules"
              onClick={() =>
                set({ kind: filter.kind === "module" ? "" : "module" })
              }
            />
          </div>

          {summary.languages?.length > 1 && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="w-16 text-gray-500">Language</span>
              {summary.languages.map(([name]) => (
                <ToggleChip
                  key={name}
                  on={filter.language === name}
                  label={name}
                  onClick={() =>
                    set({ language: filter.language === name ? "" : name })
                  }
                />
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1">
            <span className="w-16 text-gray-500">Graph</span>
            <ToggleChip
              on={filter.only_hubs}
              label="hubs"
              onClick={() => toggle("only_hubs")}
            />
            <ToggleChip
              on={filter.only_no_callers}
              label="no callers"
              onClick={() => toggle("only_no_callers")}
            />
            <ToggleChip
              on={filter.only_cycles}
              label="in a cycle"
              onClick={() => toggle("only_cycles")}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-gray-500">Complexity</span>
            <input
              type="range"
              min={0}
              max={40}
              value={filter.min_complexity}
              onChange={(e) => set({ min_complexity: Number(e.target.value) })}
              className="flex-1"
            />
            <span className="w-10 text-right text-gray-400">
              {filter.min_complexity > 0 ? `>=${filter.min_complexity}` : "any"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-gray-500">Churn</span>
            <input
              type="range"
              min={0}
              max={99}
              value={filter.min_churn_pct}
              onChange={(e) => set({ min_churn_pct: Number(e.target.value) })}
              className="flex-1"
            />
            <span className="w-10 text-right text-gray-400">
              {filter.min_churn_pct > 0
                ? `top ${100 - filter.min_churn_pct}%`
                : "any"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-gray-500">Functions</span>
            <input
              type="range"
              min={0}
              max={40}
              value={filter.min_methods}
              onChange={(e) => set({ min_methods: Number(e.target.value) })}
              className="flex-1"
            />
            <span className="w-10 text-right text-gray-400">
              {filter.min_methods > 0 ? `>=${filter.min_methods}` : "any"}
            </span>
          </div>

          <div className="border-t border-gray-800 pt-1.5 text-[10px] leading-snug text-gray-500">
            {FILTER_HELP}
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
