import { ToggleChip } from "../../../components/toggle-chip";
import type { CitySummary, FilterState } from "../../../types";
import { activeFilters, EMPTY_FILTER } from "../../../utils/filter";

const FILTER_HELP =
  'Buildings that do not match fade out rather than disappear, so a match is still read in context. "No callers" is a question, not a verdict: a library\'s whole public surface has none.';

interface Props {
  summary: CitySummary;
  filter: FilterState;
  onFilter: (f: FilterState) => void;
}

export function FilterControls({ summary, filter, onFilter }: Props) {
  const set = (patch: Partial<FilterState>) =>
    onFilter({ ...filter, ...patch });
  const toggle = (k: keyof FilterState) =>
    set({ [k]: !filter[k] } as Partial<FilterState>);
  const active = activeFilters(filter);

  return (
    <div className="flex shrink-0 flex-col gap-2" title={FILTER_HELP}>
      <div className="flex flex-wrap items-center gap-1">
        <span className="w-18 opacity-70">Shape</span>
        <ToggleChip
          on={filter.kind === "type"}
          label="types"
          onClick={() => set({ kind: filter.kind === "type" ? "" : "type" })}
        />
        <ToggleChip
          on={filter.kind === "module"}
          label="modules"
          onClick={() =>
            set({ kind: filter.kind === "module" ? "" : "module" })
          }
        />
      </div>

      {summary.languages.length > 1 && (
        <div className="flex flex-wrap items-center gap-1">
          <span className="w-18 opacity-70">Language</span>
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
        <span className="w-18 opacity-70">Graph</span>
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
      </div>

      {filter.district && (
        <div className="flex flex-wrap items-center gap-1">
          <span className="w-18 opacity-70">District</span>
          <ToggleChip
            on
            label={filter.district}
            onClick={() => set({ district: "" })}
          />
        </div>
      )}

      <div className="flex items-center gap-2">
        <span className="w-18 shrink-0 opacity-70">Complexity</span>
        <input
          type="range"
          min={0}
          max={40}
          value={filter.min_complexity}
          onChange={(e) => set({ min_complexity: Number(e.target.value) })}
          className="accent-sun flex-1"
        />
        <span className="w-12 text-right opacity-80">
          {filter.min_complexity > 0 ? `>=${filter.min_complexity}` : "any"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="w-18 shrink-0 opacity-70">Churn</span>
        <input
          type="range"
          min={0}
          max={99}
          value={filter.min_churn_pct}
          onChange={(e) => set({ min_churn_pct: Number(e.target.value) })}
          className="accent-sun flex-1"
        />
        <span className="w-12 text-right opacity-80">
          {filter.min_churn_pct > 0
            ? `top ${100 - filter.min_churn_pct}%`
            : "any"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="w-18 shrink-0 opacity-70">Functions</span>
        <input
          type="range"
          min={0}
          max={40}
          value={filter.min_methods}
          onChange={(e) => set({ min_methods: Number(e.target.value) })}
          className="accent-sun flex-1"
        />
        <span className="w-12 text-right opacity-80">
          {filter.min_methods > 0 ? `>=${filter.min_methods}` : "any"}
        </span>
      </div>

      {active > 0 && (
        <button
          onClick={() =>
            onFilter({ ...EMPTY_FILTER, only_cycles: filter.only_cycles })
          }
          className="cursor-pointer self-start underline opacity-80 hover:opacity-100"
        >
          Clear {active === 1 ? "filter" : `${active} filters`}
        </button>
      )}
    </div>
  );
}
