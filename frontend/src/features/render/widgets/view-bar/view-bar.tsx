import type { CitySummary } from "../../types";
import { cityDate } from "../../utils/dates";
import { fitsCity } from "../../utils/dock-size";
import { LegendBar } from "../legend/legend-bar";
import { DayButton } from "./components/day-button";
import { ModePicker } from "./components/mode-picker";

interface Props {
  summary: CitySummary;
  mode: string;
  modeOpen: boolean;
  day: number | null;
  historyOpen: boolean;
  cityWidth: number;
  onMode: (mode: string) => void;
  onModeOpen: (open: boolean) => void;
  onHistory: () => void;
  onLegend: () => void;
}

export function ViewBar({
  summary,
  mode,
  modeOpen,
  day,
  historyOpen,
  cityWidth,
  onMode,
  onModeOpen,
  onHistory,
  onLegend,
}: Props) {
  return (
    <div className="flex flex-col items-end gap-3 text-white">
      <div className="flex items-center gap-6">
        {summary.history_days > 0 && (
          <DayButton
            date={cityDate(summary, day)}
            open={historyOpen}
            compact={!fitsCity("date", cityWidth)}
            onToggle={onHistory}
          />
        )}
        <ModePicker
          summary={summary}
          mode={mode}
          open={modeOpen}
          onOpen={onModeOpen}
          onMode={onMode}
        />
      </div>
      {fitsCity("legend", cityWidth) && (
        <button
          inert={modeOpen}
          onClick={onLegend}
          title="What the colours, shapes and arcs mean"
          className={`ease-snappy focus-visible:outline-sun hover:bg-shade/35 -m-2 w-[19rem] cursor-pointer rounded-lg p-2 transition-[opacity,background-color] duration-150 focus-visible:outline-2 ${modeOpen ? "opacity-0" : ""}`}
        >
          <LegendBar summary={summary} mode={mode} align="end" />
        </button>
      )}
    </div>
  );
}
