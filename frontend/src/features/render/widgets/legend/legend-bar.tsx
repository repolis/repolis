import type { CitySummary } from "../../types";
import { colorMode } from "../../utils/color-modes";
import { css, ramp } from "../../utils/colors";

const STEPS = [0.05, 0.3, 0.55, 0.8, 1];

interface Props {
  summary: CitySummary;
  mode: string;
  align: "start" | "end";
}

export function LegendBar({ summary, mode, align }: Props) {
  const { ends, swatches } = colorMode(mode);

  if (swatches)
    return (
      <span
        className={`flex flex-wrap gap-x-3 gap-y-1 text-xs ${align === "end" ? "justify-end" : ""}`}
      >
        {swatches(summary).map(([label, color]) => (
          <span key={label} className="flex items-center gap-1.5">
            <i
              className="size-2.5 rounded-[2px]"
              style={{ background: color }}
            />
            {label}
          </span>
        ))}
      </span>
    );

  return (
    <span className="block text-xs">
      <span className="flex gap-0.75">
        {STEPS.map((t) => (
          <i
            key={t}
            className="h-2 flex-1 rounded-[1px]"
            style={{ background: css(ramp(t)) }}
          />
        ))}
      </span>
      {ends && (
        <span className="mt-1 flex justify-between">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </span>
      )}
    </span>
  );
}
