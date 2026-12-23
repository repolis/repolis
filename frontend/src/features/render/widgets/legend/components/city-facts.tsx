import { Fact } from "../../../components/fact";
import type { CitySummary } from "../../../types";

const SKIPPED_SHOWN = 3;

function skippedLine(dirs: string[]): string {
  const rest = dirs.length - SKIPPED_SHOWN;
  const shown = dirs.slice(0, SKIPPED_SHOWN).join(", ");
  return rest > 0 ? `${shown} +${rest}` : shown;
}

function count(n: number): string {
  return n.toLocaleString("en-US");
}

interface Props {
  summary: CitySummary;
}

export function CityFacts({ summary }: Props) {
  const cycleSizes = summary.cycles.map((c) => c.size).join(", ");
  return (
    <dl className="flex flex-col gap-1.5">
      <Fact label="Buildings" value={count(summary.total_buildings)} />
      <Fact label="Types" value={count(summary.total_types)} />
      <Fact label="File modules" value={count(summary.total_modules)} />
      <Fact label="Files" value={count(summary.total_files)} />
      <Fact label="Lines" value={count(summary.total_loc)} />
      <Fact
        label="Languages"
        value={summary.languages.map(([name, n]) => `${name} ${n}`).join(", ")}
      />
      <Fact
        label="Functions placed"
        value={`${count(summary.total_methods)}, ${count(summary.orphans)} left over`}
      />
      <Fact
        label="Placed by"
        value={`rule ${count(summary.methods_by_rule)}, model ${count(summary.methods_by_llm)}`}
      />
      <Fact label="Model calls" value={count(summary.llm_calls)} />
      {summary.cycles.length > 0 && (
        <Fact
          label="Cycles"
          value={`${summary.cycles.length}, of ${cycleSizes} buildings`}
        />
      )}
      {summary.skipped_dirs.length > 0 && (
        <Fact label="Skipped" value={skippedLine(summary.skipped_dirs)} />
      )}
    </dl>
  );
}
