import { useLingering } from "../../hooks/use-lingering";
import { useSwap } from "../../hooks/use-swap";
import type { CitySummary } from "../../types";
import type { StatusLine } from "../../utils/status-line";
import { StatusMessage } from "./components/status-message";
import { Timeline } from "./components/timeline";

function leftEdge(narrow: boolean, besidePanel: boolean): string {
  if (narrow) return "left-4";
  if (besidePanel) return "left-[clamp(24rem,var(--city-width)-18rem,32rem)]";
  return "left-[24rem]";
}

function rightEdge(narrow: boolean, besideCode: boolean): string {
  if (besideCode) return "right-[calc(var(--dock-width)+4.875rem)]";
  if (narrow) return "right-18";
  return "right-[24rem] max-xl:right-18";
}

interface Props {
  summary: CitySummary;
  narrow: boolean;
  besidePanel: boolean;
  besideCode: boolean;
  status: StatusLine | null;
  busy: boolean;
  share: number | null;
  day: number | null;
  historyOpen: boolean;
  onDay: (day: number | null) => void;
}

export function CityFooter({
  summary,
  narrow,
  besidePanel,
  besideCode,
  status,
  busy,
  share,
  day,
  historyOpen,
  onDay,
}: Props) {
  const place = useSwap(
    `${leftEdge(narrow, besidePanel)} ${rightEdge(narrow, besideCode)}`,
  );
  const history = useLingering(historyOpen ? true : null);

  return (
    <div
      className={`ease-snappy absolute bottom-4 z-30 flex flex-col items-center gap-4 transition-opacity duration-150 *:pointer-events-auto ${place.leaving ? "opacity-0" : ""} ${place.value}`}
    >
      {status && <StatusMessage line={status} busy={busy} share={share} />}
      {history.value && (
        <Timeline
          summary={summary}
          day={day}
          leaving={history.leaving}
          onChange={onDay}
        />
      )}
    </div>
  );
}
