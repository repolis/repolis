import { METER_SEGMENTS } from "../../utils/ranks";
import { Icon, type IconName } from "../icon";

const SEGMENTS = Array.from({ length: METER_SEGMENTS }, (_, i) => i);
const GREEN_HUE = 140;
const UNFILLED_OPACITY = 0.18;

function segmentColor(index: number): string {
  const share = index / (METER_SEGMENTS - 1);
  return `hsl(${Math.round(GREEN_HUE * (1 - share))} 70% 55%)`;
}

interface Props {
  icon: IconName;
  label: string;
  note: string;
  filled: number;
  hint: string;
}

export function Meter({ icon, label, note, filled, hint }: Props) {
  return (
    <div title={hint}>
      <div className="font-label tracking-label flex items-center gap-2 text-[13px] uppercase">
        <Icon name={icon} className="size-4.5 opacity-90" />
        {label}
        <span className="font-body ml-auto text-xs tracking-normal normal-case opacity-75">
          {note}
        </span>
      </div>
      <div className="mt-2 flex h-3.5 gap-0.5">
        {SEGMENTS.map((i) => (
          <span
            key={i}
            className="flex-1 rounded-[2px]"
            style={{
              background: segmentColor(i),
              opacity: i < filled ? 1 : UNFILLED_OPACITY,
            }}
          />
        ))}
      </div>
    </div>
  );
}
