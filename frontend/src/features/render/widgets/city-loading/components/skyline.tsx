interface Plot {
  step: number;
  height: number;
  width: number;
}

const PLOTS: Plot[] = [
  { step: 2, height: 42, width: 5 },
  { step: 0, height: 68, width: 4 },
  { step: 4, height: 54, width: 6 },
  { step: 1, height: 88, width: 4 },
  { step: 3, height: 36, width: 7 },
  { step: 5, height: 74, width: 5 },
  { step: 2, height: 58, width: 4 },
  { step: 0, height: 46, width: 6 },
  { step: 4, height: 96, width: 4 },
  { step: 3, height: 64, width: 5 },
  { step: 1, height: 40, width: 7 },
  { step: 5, height: 82, width: 4 },
  { step: 2, height: 50, width: 5 },
  { step: 0, height: 76, width: 5 },
  { step: 3, height: 44, width: 6 },
  { step: 5, height: 60, width: 4 },
  { step: 1, height: 70, width: 5 },
  { step: 4, height: 38, width: 6 },
];

const PLOTS_ON_A_PHONE = 9;

function stateOf(plot: Plot, step: number, stopped: boolean): string {
  if (plot.step < step) return "bg-paper/70";
  if (plot.step === step && !stopped)
    return "bg-paper/45 scale-y-50 motion-safe:animate-pulse";
  return "bg-paper/20 scale-y-15";
}

interface Props {
  step: number;
  stopped: boolean;
}

export function Skyline({ step, stopped }: Props) {
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 bottom-0 flex h-[36%] items-end gap-1.5 px-6 max-sm:gap-1 max-sm:px-3"
    >
      {PLOTS.map((plot, i) => (
        <div
          key={i}
          className={`ease-snappy relative origin-bottom rounded-t-lg motion-safe:transition-[scale,background-color] motion-safe:duration-700 ${i < PLOTS_ON_A_PHONE ? "" : "max-sm:hidden"} ${stateOf(plot, step, stopped)}`}
          style={{ height: `${plot.height}%`, flexGrow: plot.width }}
        >
          <div
            className={`bg-windows absolute top-3 right-0 bottom-3 left-2 transition-opacity duration-500 ${plot.step < step ? "opacity-40 delay-200" : "opacity-0"}`}
          />
        </div>
      ))}
    </div>
  );
}
