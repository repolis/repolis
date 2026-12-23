import { useEffect, useState } from "react";

import { Icon } from "../../../components/icon";
import { Reveal } from "../../../components/reveal";
import type { CitySummary } from "../../../types";

const PLAY_MS = 12_000;
const STEP_MS = 32;

interface Props {
  summary: CitySummary;
  day: number | null;
  leaving: boolean;
  onChange: (day: number | null) => void;
}

export function Timeline({ summary, day, leaving, onChange }: Props) {
  const [playing, setPlaying] = useState(false);
  const total = summary.history_days;

  useEffect(() => {
    if (!playing || leaving || total <= 0) return;
    let frame = 0;
    let last = performance.now();
    let current = 0;
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      if (now - last < STEP_MS) return;
      current += ((now - last) / PLAY_MS) * total;
      last = now;
      if (current < total) return onChange(Math.round(current));
      onChange(null);
      setPlaying(false);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, leaving, total, onChange]);

  if (total <= 0) return null;

  return (
    <Reveal
      from="below"
      leaving={leaving}
      className="flex w-[40rem] max-w-full items-center gap-4"
    >
      <button
        onClick={() => {
          if (!playing) onChange(0);
          setPlaying(!playing);
        }}
        aria-label={playing ? "Stop" : "Play the history"}
        className="bg-paper text-panel shadow-edge-raised ease-snappy rounded-tile active:shadow-edge-pressed grid size-15 shrink-0 cursor-pointer place-items-center transition-[translate,box-shadow] duration-150 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0.75"
      >
        <Icon name={playing ? "stop" : "play"} className="size-7" />
      </button>
      <input
        type="range"
        min={0}
        max={total}
        value={day ?? total}
        aria-label="Day in the history"
        onChange={(e) => {
          setPlaying(false);
          const value = Number(e.target.value);
          onChange(value >= total ? null : value);
        }}
        className="accent-sun h-2 flex-1 cursor-pointer"
      />
    </Reveal>
  );
}
