import { Hint } from "../../components/hint";
import type { CitySummary } from "../../types";
import { plural } from "../../utils/tree-labels";
import { HeaderCount } from "./components/header-count";

function languagesLine(summary: CitySummary): string {
  const names = summary.languages.map(([name]) => name).join(", ");
  const files = `${summary.total_files} files`;
  return names ? `${names}, ${files}` : files;
}

interface Props {
  owner: string;
  repo: string;
  summary: CitySummary;
  compact: boolean;
  onCycles: () => void;
}

export function CityHeader({ owner, repo, summary, compact, onCycles }: Props) {
  const buildings = plural(summary.total_buildings, "building");
  const districts = plural(summary.districts.length, "district");
  const cycles = plural(summary.cycles.length, "cycle");
  return (
    <header className="font-label flex items-center gap-5 text-white">
      <div
        title={`${owner} / ${repo}`}
        className={`tracking-label leading-tight uppercase *:truncate ${compact ? "max-w-34" : "max-w-80"}`}
      >
        <div className="text-[13px]">
          {owner} / {repo}
        </div>
        <div className="text-[11px] opacity-75">{languagesLine(summary)}</div>
      </div>
      {!compact && (
        <>
          <Hint
            title={buildings}
            detail="One for every type or file module in the code."
            side="bottom"
          >
            <span tabIndex={0}>
              <HeaderCount
                icon="building"
                value={summary.total_buildings}
                meaning={buildings}
              />
            </span>
          </Hint>
          <Hint
            title={districts}
            detail="Groups of code that mostly call each other."
            side="bottom"
          >
            <span tabIndex={0}>
              <HeaderCount
                icon="layers"
                value={summary.districts.length}
                meaning={districts}
              />
            </span>
          </Hint>
          {summary.cycles.length > 0 && (
            <Hint
              title={cycles}
              detail="Modules that depend on each other in a loop. Click to list them."
              side="bottom"
            >
              <button
                onClick={onCycles}
                className="border-paper/85 cursor-pointer border-b-2"
              >
                <HeaderCount
                  icon="churn"
                  value={summary.cycles.length}
                  meaning={cycles}
                />
              </button>
            </Hint>
          )}
        </>
      )}
    </header>
  );
}
