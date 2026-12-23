import { DetailTabs } from "../../components/building-details/detail-tabs";
import { DetailView } from "../../components/building-details/detail-view";
import { ExplanationBox } from "../../components/building-details/explanation-box";
import {
  PathNote,
  type PathStart,
} from "../../components/building-details/path-note";
import { Icon } from "../../components/icon";
import type { Explanation } from "../../hooks/use-explanation";
import type { BuildingInfo, SelectPayload, SourceTarget } from "../../types";
import { detailTabs, tabFor, type DetailTab } from "../../utils/detail-tabs";
import type { Ranks } from "../../utils/ranks";
import { BuildingTitle } from "./components/building-title";
import { BundleInspector } from "./components/bundle-inspector";
import { DistrictInspector } from "./components/district-inspector";
import { LinkInspector } from "./components/link-inspector";
import {
  SelectionActions,
  type Action,
  type PressedActions,
} from "./components/selection-actions";

interface Props {
  selection: SelectPayload;
  tab: DetailTab;
  pressed: PressedActions;
  ranks: Ranks;
  openFile: string | null;
  pathStart: PathStart | null;
  colorOf: (b: BuildingInfo) => string;
  explanation: Explanation;
  onTab: (tab: DetailTab) => void;
  onAction: (action: Action) => void;
  onClose: () => void;
  onPick: (nameOrId: string) => void;
  onLink: (fromId: string, toId: string) => void;
  onFolder: (path: string) => void;
  onOpen: (target: SourceTarget) => void;
  onCancelPath: () => void;
}

export function InspectorPanel({
  selection,
  tab,
  pressed,
  ranks,
  openFile,
  pathStart,
  colorOf,
  explanation,
  onTab,
  onAction,
  onClose,
  onPick,
  onLink,
  onFolder,
  onOpen,
  onCancelPath,
}: Props) {
  const building = selection.type === "Building" ? selection.data : null;
  const shownTab = building ? tabFor(building, tab) : tab;
  return (
    <aside
      aria-label="Selection"
      className="bg-panel rounded-card relative flex max-h-full min-h-0 flex-col text-xs text-white select-text"
    >
      <button
        onClick={onClose}
        aria-label="Close (Esc)"
        className="ease-snappy focus-visible:outline-sun absolute top-2.5 right-2.5 z-10 grid size-8 cursor-pointer place-items-center rounded-full text-white/75 transition-[color,background-color] duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-2"
      >
        <Icon name="close" className="size-4.5" />
      </button>
      {building && (
        <div className="border-paper/15 shrink-0 border-b px-4 pt-4">
          <BuildingTitle
            info={building}
            color={colorOf(building)}
            onFolder={onFolder}
          />
          <div className="mt-2 -mb-px">
            <DetailTabs
              tabs={detailTabs(building)}
              active={shownTab}
              onTab={onTab}
            />
          </div>
        </div>
      )}
      <div
        key={building ? `${building.id}\n${shownTab}` : selection.type}
        className="min-h-0 overflow-x-hidden overflow-y-auto p-4"
      >
        {building && (
          <DetailView
            tab={shownTab}
            info={building}
            ranks={ranks}
            openFile={openFile}
            onOpen={onOpen}
            onPick={onPick}
            onLink={onLink}
          />
        )}
        {selection.type === "District" && (
          <DistrictInspector info={selection.data} onPick={onPick} />
        )}
        {selection.type === "Bundle" && (
          <BundleInspector
            key={`${selection.data.a.id}\n${selection.data.b.id}`}
            info={selection.data}
            onLink={onLink}
          />
        )}
        {selection.type === "Link" && (
          <LinkInspector info={selection.data} onPick={onPick} />
        )}
      </div>
      {selection.type !== "Bundle" && (
        <div className="flex shrink-0 flex-col gap-3 px-4 pt-1 pb-4.5">
          {building && <ExplanationBox explanation={explanation} />}
          {building && pathStart && (
            <PathNote start={pathStart} onCancel={onCancelPath} />
          )}
          <SelectionActions
            selection={selection}
            pressed={pressed}
            onAction={onAction}
          />
        </div>
      )}
    </aside>
  );
}
