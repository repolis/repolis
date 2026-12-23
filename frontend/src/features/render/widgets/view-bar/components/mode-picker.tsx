import { Hint } from "../../../components/hint";
import { Icon, type IconName } from "../../../components/icon";
import { Reveal } from "../../../components/reveal";
import { useLingering } from "../../../hooks/use-lingering";
import type { CitySummary } from "../../../types";
import {
  COLOR_MODES,
  colorMode,
  type ColorMode,
} from "../../../utils/color-modes";
import { css, ramp } from "../../../utils/colors";

const MODE_ICONS: Record<string, IconName> = {
  typology: "layers",
  complexity: "complexity",
  age: "clock",
  churn: "churn",
  fanin: "fanin",
  instability: "balance",
  language: "text",
  smells: "drop",
  born: "sprout",
};

const SAMPLE_LEVELS = [0.1, 0.55, 1];

function sampleColors(mode: ColorMode, summary: CitySummary): string[] {
  if (mode.swatches)
    return mode
      .swatches(summary)
      .slice(0, SAMPLE_LEVELS.length)
      .map(([, color]) => color);
  return SAMPLE_LEVELS.map((t) => css(ramp(t)));
}

function modeIcon(id: string): IconName {
  return MODE_ICONS[id] ?? "layers";
}

interface Props {
  summary: CitySummary;
  mode: string;
  open: boolean;
  onOpen: (open: boolean) => void;
  onMode: (mode: string) => void;
}

export function ModePicker({ summary, mode, open, onOpen, onMode }: Props) {
  const current = colorMode(mode);
  const popover = useLingering(open ? true : null);
  return (
    <div className="relative">
      <Hint
        title="Colour"
        detail="Choose what the building colours show."
        side="bottom-end"
        off={open}
      >
        <button
          onClick={() => onOpen(!open)}
          aria-expanded={open}
          className={`font-label flex cursor-pointer items-center gap-2 border-b-2 pb-0.5 text-lg transition-opacity duration-150 hover:opacity-85 ${open ? "border-sun" : "border-paper/85"}`}
        >
          <Icon name={modeIcon(current.id)} className="size-5" />
          {current.label}
        </button>
      </Hint>
      {popover.value && (
        <Reveal
          from="above"
          leaving={popover.leaving}
          className="absolute top-11 right-0 z-50"
        >
          <div
            role="radiogroup"
            aria-label="Colour mode"
            className="bg-panel rounded-card grid w-[min(25rem,var(--city-width))] grid-cols-3 gap-2.5 p-3.5"
          >
            {COLOR_MODES.map((m) => (
              <button
                key={m.id}
                role="radio"
                aria-checked={m.id === mode}
                title={m.help}
                onClick={() => {
                  onMode(m.id);
                  onOpen(false);
                }}
                className={`font-label tracking-label rounded-tile flex cursor-pointer flex-col items-center gap-1.5 px-1 pt-3 pb-2.5 text-xs uppercase transition-colors duration-150 ${m.id === mode ? "bg-paper text-panel" : "bg-paper/8 hover:bg-paper/16 text-white"}`}
              >
                <Icon name={modeIcon(m.id)} className="size-6.5" />
                {m.label}
                <span className="flex gap-0.5">
                  {sampleColors(m, summary).map((color, i) => (
                    <i
                      key={i}
                      className="h-1.5 w-3 rounded-[1px]"
                      style={{ background: color }}
                    />
                  ))}
                </span>
              </button>
            ))}
          </div>
        </Reveal>
      )}
    </div>
  );
}
