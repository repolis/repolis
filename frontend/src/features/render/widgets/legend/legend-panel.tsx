import { CountCell } from "../../components/count-cell";
import { Drawer } from "../../components/drawer";
import { Fact } from "../../components/fact";
import { Section } from "../../components/section";
import type { CitySummary } from "../../types";
import { AGE_FADES_IN_MODE, colorMode } from "../../utils/color-modes";
import { ARC_COLORS } from "../../utils/colors";
import { ArcSample } from "./components/arc-sample";
import { CityFacts } from "./components/city-facts";
import { ShapeSample } from "./components/shape-sample";
import { LegendBar } from "./legend-bar";

const SAMPLE_BUILDINGS = 36;

const CONTROLS = [
  ["Orbit", "drag"],
  ["Zoom", "scroll"],
  ["Pan", "W A S D"],
  ["Reset the view", "R"],
  ["Search", "/"],
  ["Read the code", "Enter"],
  ["Close what is on top", "Esc"],
];

interface Props {
  summary: CitySummary;
  mode: string;
}

export function LegendPanel({ summary, mode }: Props) {
  const { label, help } = colorMode(mode);
  return (
    <Drawer title="Legend">
      <div className="-mx-1 flex min-h-0 flex-col gap-4 overflow-y-auto px-1 leading-snug">
        <Section title={`Colour: ${label}`}>
          <p className="mb-1.5 text-white/85">{help}</p>
          <LegendBar summary={summary} mode={mode} align="start" />
          {mode === AGE_FADES_IN_MODE && (
            <p className="mt-1.5 text-white/85">Pale = not edited recently.</p>
          )}
        </Section>

        <Section title="Buildings">
          <ul className="flex flex-col gap-2">
            <ShapeSample shape="h-6 w-2.5">Taller = more functions</ShapeSample>
            <ShapeSample shape="h-2.5 w-6">Wider = more fields</ShapeSample>
            <li className="flex items-center gap-3">
              <span className="flex w-11 shrink-0" aria-hidden>
                <CountCell count={SAMPLE_BUILDINGS} className="rounded-sm" />
              </span>
              Number on a district = its buildings
            </li>
          </ul>
        </Section>

        <Section title="Arcs">
          <ul className="flex flex-col gap-2">
            <ArcSample colors={ARC_COLORS.calls}>Calls</ArcSample>
            <ArcSample colors={ARC_COLORS.types}>Field types only</ArcSample>
            <ArcSample colors={ARC_COLORS.cycle}>Dependency cycle</ArcSample>
            <ArcSample colors={ARC_COLORS.highlighted}>
              The selection or the path
            </ArcSample>
          </ul>
          <p className="mt-1.5 text-white/85">
            An arc darkens and narrows toward the code being called. Zoomed out,
            arcs between districts merge into bands.
          </p>
        </Section>

        <Section title="Controls">
          <dl className="flex flex-col gap-1.5">
            {CONTROLS.map(([action, keys]) => (
              <Fact key={action} label={action} value={keys} />
            ))}
          </dl>
        </Section>

        <Section title="This city">
          <CityFacts summary={summary} />
        </Section>
      </div>
    </Drawer>
  );
}
