import { BuildingTags } from "../../components/building-details/building-tags";
import { DetailTabs } from "../../components/building-details/detail-tabs";
import { DetailView } from "../../components/building-details/detail-view";
import { ExplanationBox } from "../../components/building-details/explanation-box";
import {
  PathNote,
  type PathStart,
} from "../../components/building-details/path-note";
import { Icon } from "../../components/icon";
import { ToggleChip } from "../../components/toggle-chip";
import type { Explanation } from "../../hooks/use-explanation";
import type { BuildingInfo, SourceTarget } from "../../types";
import { detailTabs, tabFor, type DetailTab } from "../../utils/detail-tabs";
import type { Ranks } from "../../utils/ranks";

function sizeLine(info: BuildingInfo): string {
  const lines = `${info.lines_of_code.toLocaleString("en-US")} lines`;
  if (info.max_complexity === 0) return lines;
  return `${lines}, complexity ${info.max_complexity}`;
}

interface Props {
  info: BuildingInfo;
  color: string;
  tab: DetailTab | null;
  openFile: string;
  ranks: Ranks;
  pathStart: PathStart | null;
  explanation: Explanation;
  onTab: (tab: DetailTab | null) => void;
  onOpen: (target: SourceTarget) => void;
  onPick: (id: string) => void;
  onLink: (fromId: string, toId: string) => void;
  onPath: () => void;
  onCancelPath: () => void;
  onExplain: () => void;
}

export function BuildingStrip({
  info,
  color,
  tab,
  openFile,
  ranks,
  pathStart,
  explanation,
  onTab,
  onOpen,
  onPick,
  onLink,
  onPath,
  onCancelPath,
  onExplain,
}: Props) {
  const shown = tab && tabFor(info, tab);
  return (
    <section
      aria-label="Selected building"
      className="bg-panel-side @container flex max-h-[48%] shrink-0 flex-col border-t border-white/10"
    >
      <div className="flex shrink-0 items-center gap-2.5 px-3 pt-2.5">
        <i
          className="size-3 shrink-0 rounded-[3px]"
          style={{ background: color }}
          aria-hidden
        />
        <h2 className="font-label min-w-0 truncate text-base leading-tight">
          {info.name}
        </h2>
        <div className="shrink-0 @max-md:hidden">
          <BuildingTags info={info} />
        </div>
        <button
          onClick={() => onTab(shown ? null : "about")}
          aria-expanded={shown !== null}
          className="focus-visible:outline-sun ml-auto flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 text-white/75 transition-[color,background-color] duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-2"
        >
          {shown ? "Hide details" : "Show details"}
          <Icon
            name="chevron"
            className={`ease-snappy size-3.5 transition-[rotate] duration-200 ${shown ? "rotate-180" : ""}`}
          />
        </button>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 px-3 pt-0.5">
        <DetailTabs
          tabs={detailTabs(info)}
          active={shown}
          onTab={(next) => onTab(next === shown ? null : next)}
        />
        <span className="shrink-0 text-white/65 @max-lg:hidden">
          {sizeLine(info)}
        </span>
      </div>
      {shown && (
        <div
          key={`${info.id}\n${shown}`}
          className="ease-snappy min-h-0 overflow-x-hidden overflow-y-auto border-t border-white/10 px-3 py-3 transition-opacity duration-200 starting:opacity-0"
        >
          <DetailView
            tab={shown}
            info={info}
            ranks={ranks}
            openFile={openFile}
            onOpen={onOpen}
            onPick={onPick}
            onLink={onLink}
          />
          {shown === "about" && (
            <div className="mt-3 flex flex-col gap-2.5">
              <div className="flex flex-wrap gap-2">
                <ToggleChip
                  on={pathStart?.isHere ?? false}
                  label={
                    pathStart ? "Start the path here" : "Start a path here"
                  }
                  onClick={onPath}
                />
                <ToggleChip
                  on={explanation.text !== null || explanation.loading}
                  label="Explain this"
                  onClick={onExplain}
                />
              </div>
              {pathStart && (
                <PathNote start={pathStart} onCancel={onCancelPath} />
              )}
              <ExplanationBox explanation={explanation} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
