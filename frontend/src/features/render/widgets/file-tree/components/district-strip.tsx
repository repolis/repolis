import { TYPOLOGY_COLORS } from "../../../utils/colors";
import type { DistrictShare } from "../../../utils/tree-counts";

interface Props {
  spread: DistrictShare[];
}

export function DistrictStrip({ spread }: Props) {
  return (
    <span className="flex h-1.5 w-10 shrink-0 gap-px" aria-hidden>
      {spread.map((d) => (
        <span
          key={d.name}
          className="h-full rounded-[1px]"
          style={{
            flexGrow: d.count,
            background: TYPOLOGY_COLORS[d.typology] ?? TYPOLOGY_COLORS.unknown,
          }}
        />
      ))}
    </span>
  );
}
