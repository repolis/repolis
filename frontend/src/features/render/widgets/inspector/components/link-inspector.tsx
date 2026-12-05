import type { LinkInfo } from "../../../types";
import { arrowOf, linkSummary } from "../../../utils/links";
import { BuildingButton } from "./building-button";
import { LinkSideDetail } from "./link-side-detail";

interface Props {
  info: LinkInfo;
  onPick: (id: string) => void;
}

export function LinkInspector({ info, onPick }: Props) {
  const both = Boolean(info.aToB && info.bToA);
  const inCycle = info.aToB?.inCycle || info.bToA?.inCycle;

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="min-w-0 border-b border-gray-700 pr-5 pb-2">
        <div className="flex items-center gap-2 text-[11px] text-gray-400">
          <span>Link</span>
          {inCycle && (
            <span
              className="rounded border border-red-700 px-1 text-red-400"
              title="These two buildings are part of a dependency cycle that crosses module boundaries"
            >
              cycle
            </span>
          )}
        </div>
        <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 text-sm font-bold text-white">
          <BuildingButton building={info.a} onPick={onPick} />
          <span
            className="font-normal text-gray-400"
            title={both ? "Each uses the other" : undefined}
          >
            {arrowOf(info)}
          </span>
          <BuildingButton building={info.b} onPick={onPick} />
        </div>
        <div className="mt-1 text-gray-400">{linkSummary(info)}</div>
      </div>

      {info.aToB && (
        <LinkSideDetail from={info.a} to={info.b} side={info.aToB} />
      )}
      {info.bToA && (
        <LinkSideDetail from={info.b} to={info.a} side={info.bToA} />
      )}
    </div>
  );
}
