import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useParams } from "@tanstack/react-router";

import { rememberCity } from "@/shared/recent-cities";
import {
  camera_state,
  load_city_data,
  reset_camera,
  set_camera_state,
} from "@/wasm/engine";

import { SearchBar } from "./components/search-bar";
import { Tooltip } from "./components/tooltip";
import { useAppearance } from "./hooks/use-appearance";
import { useCityLoader } from "./hooks/use-city-loader";
import { useDockWidth } from "./hooks/use-dock-width";
import { useEngineEvents } from "./hooks/use-engine-events";
import { useExplanation } from "./hooks/use-explanation";
import { useFlight } from "./hooks/use-flight";
import { useHotkeys } from "./hooks/use-hotkeys";
import { useLingering } from "./hooks/use-lingering";
import { useLinks } from "./hooks/use-links";
import { useModeColors } from "./hooks/use-mode-colors";
import { usePainted } from "./hooks/use-painted";
import { usePath } from "./hooks/use-path";
import { usePinnedUrl } from "./hooks/use-pinned-url";
import { useScope } from "./hooks/use-scope";
import { useStillPage } from "./hooks/use-still-page";
import { useSwap } from "./hooks/use-swap";
import { useUrlSync } from "./hooks/use-url-sync";
import type {
  BuildingInfo,
  CitySummary,
  DistrictInfo,
  LinkInfo,
  SelectPayload,
  SourceTarget,
} from "./types";
import {
  buildCity,
  hoverInfo,
  linkBetween,
  resolveSymbol,
  selection as toSelection,
  type City,
  type EngineTarget,
} from "./utils/city";
import { colorMode, type Scales } from "./utils/color-modes";
import type { DetailTab } from "./utils/detail-tabs";
import { fitsCity } from "./utils/dock-size";
import { buildFileTree, buildingsUnder, folderPaths } from "./utils/file-tree";
import { activeFilters, framedIds, visibleBuildings } from "./utils/filter";
import { toggledCycle, type FocusedCycle } from "./utils/highlight";
import { leaders, leaderTitle } from "./utils/leaders";
import { startingFrom } from "./utils/links";
import { stageLabel, stageShare } from "./utils/load-stages";
import { splitCommit } from "./utils/permalink";
import { ranksFor } from "./utils/ranks";
import { spansByFile } from "./utils/source-lines";
import { holdsCodeOf, sourceTarget } from "./utils/spans";
import { filteredBy, historyAt, statusLine } from "./utils/status-line";
import { decodeView, type ViewURL } from "./utils/url-state";
import { CameraControls } from "./widgets/camera-controls/camera-controls";
import { CityFooter } from "./widgets/city-footer/city-footer";
import { CityHeader } from "./widgets/city-header/city-header";
import { CityLoading } from "./widgets/city-loading/city-loading";
import { CycleList } from "./widgets/cycle-list";
import { DistrictLabels } from "./widgets/district-labels";
import { ExplorePanel } from "./widgets/explore/explore-panel";
import type { RowKind } from "./widgets/file-tree/components/tree-row";
import { FileTreePanel } from "./widgets/file-tree/file-tree-panel";
import { HudShade } from "./widgets/hud-shade";
import type { Action } from "./widgets/inspector/components/selection-actions";
import { InspectorPanel } from "./widgets/inspector/inspector-panel";
import { LeadersList } from "./widgets/leaders-list";
import { LeaveDialog } from "./widgets/leave-dialog";
import { LegendPanel } from "./widgets/legend/legend-panel";
import { SettingsPanel } from "./widgets/settings-panel";
import { SideColumn } from "./widgets/side-column";
import { BuildingStrip } from "./widgets/source-view/building-strip";
import { DockSlide } from "./widgets/source-view/dock-slide";
import { SourceDock } from "./widgets/source-view/source-dock";
import { Toolbar, type Tool } from "./widgets/toolbar/toolbar";
import { ViewBar } from "./widgets/view-bar/view-bar";

type Slot = Tool | "card" | "leaders";

const NONE = new Set<string>();
const NOTHING: SelectPayload = { type: "None" };
const LEADERS_SHOWN = 5;
const DOCK_SLIDE_MS = 300;
const COVER_FADE_MS = 500;

function initialTool(view: ViewURL): Tool | null {
  if (view.filter.only_cycles) return "cycles";
  if (view.scope) return "files";
  return activeFilters(view.filter) > 0 ? "explore" : null;
}

function leftSlot(cardShown: boolean, tool: Tool | null): Slot {
  if (cardShown) return "card";
  return tool ?? "leaders";
}

export default function RenderPage() {
  const params = useParams({ from: "/city/$host/$owner/$repo" });
  const { host, owner } = params;
  const { repo, commit: pinned } = splitCommit(params.repo);
  const repoUrl = `https://${host}/${owner}/${repo}`;

  const [initial] = useState(() => decodeView(window.location.hash));
  const [mode, setMode] = useState(initial.mode);
  const [modeOpen, setModeOpen] = useState(false);
  const [filter, setFilter] = useState(initial.filter);
  const [timelineDay, setTimelineDay] = useState(initial.timeline);
  const [historyOpen, setHistoryOpen] = useState(initial.timeline !== null);
  const [tool, setTool] = useState(() => initialTool(initial));
  const [preview, setPreview] = useState<string[] | null>(null);
  const [cycle, setCycle] = useState<FocusedCycle | null>(null);

  const [summary, setSummary] = useState<CitySummary | null>(null);
  const [buildings, setBuildings] = useState<BuildingInfo[]>([]);
  const [scales, setScales] = useState<Scales | null>(null);
  const [hovered, setHovered] = useState<BuildingInfo | null>(null);
  const [selection, setSelection] = useState<SelectPayload>(NOTHING);
  const [cardOnTop, setCardOnTop] = useState(initial.selected !== null);
  const [tab, setTab] = useState<DetailTab>("about");
  const [dockTab, setDockTab] = useState<DetailTab | null>(null);
  const [source, setSource] = useState<SourceTarget | null>(initial.source);
  const [seen, setSeen] = useState(NONE);
  const [cityLoads, setCityLoads] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const frame = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const city = useRef<City | null>(null);
  const restored = useRef(false);
  // A building picked from the dock's gutter, or restored from a URL that also
  // names a source line, is already where the dock should be, so selecting it
  // must not move the dock to the building's own file.
  const keepDockFor = useRef<string | null>(null);
  // The engine drops the selection whenever a new city replaces the old one.
  const pickedId = useRef<string | null>(initial.selected);
  const carriedId = useRef<string | null>(null);

  const loader = useCityLoader(repoUrl, pinned, (raw) => {
    city.current = buildCity(raw);
    const picked = pickedId.current;
    const stays = picked !== null && city.current.indexOf.has(picked);
    carriedId.current = stays ? picked : null;
    load_city_data(raw);
  });

  const { flyTo, frame: frameBuildings } = useFlight(city);
  const links = useLinks();
  const path = usePath(city);
  const { clear: clearPath } = path;
  const scope = useScope({
    initial: initial.scope,
    buildings,
    filter,
    day: timelineDay,
    frame: frameBuildings,
  });
  const { pin: pinFolder } = scope;

  const deselect = useCallback(() => {
    pickedId.current = null;
    setSelection(NOTHING);
  }, []);

  useEngineEvents({ hover: onHover, select: onSelect, city: onCity });

  const ready = summary !== null;
  const revealed = usePainted(ready);
  const reading = ready && source !== null;
  const dock = useDockWidth(reading, frame);
  const building = selection.type === "Building" ? selection.data : null;
  const selectedId = building?.id ?? null;
  const cardShown = selection.type !== "None" && (cardOnTop || tool === null);
  const shownCycle = filter.only_cycles ? cycle : null;
  const shownFolder = scope.ids && scope.folder;
  const pathStart = path.startSeenFrom(selectedId);
  const explanation = useExplanation(repoUrl, loader.commit, selectedId);
  const { colorOf, folderColor } = useModeColors(mode, scales);

  const fileTree = useMemo(() => buildFileTree(buildings), [buildings]);
  const folders = useMemo(() => folderPaths(buildings), [buildings]);
  const spanIndex = useMemo(() => spansByFile(buildings), [buildings]);
  const ranks = useMemo(() => ranksFor(buildings), [buildings]);
  const visible = useMemo(() => {
    if (tool !== "files") return NONE;
    const matching = visibleBuildings(buildings, filter, timelineDay);
    return new Set(matching.map((b) => b.id));
  }, [tool, buildings, filter, timelineDay]);
  const shown = useMemo(() => {
    const inside = scope.inside.length > 0 ? scope.inside : buildings;
    return visibleBuildings(inside, filter, timelineDay);
  }, [scope.inside, buildings, filter, timelineDay]);
  const top = useMemo(
    () =>
      scales ? leaders(shown, colorMode(mode), scales, LEADERS_SHOWN) : [],
    [shown, mode, scales],
  );

  usePinnedUrl(host, owner, repo, loader.commit);
  useUrlSync(
    ready,
    mode,
    filter,
    selectedId,
    timelineDay,
    scope.folder,
    source,
  );
  useStillPage(canvas);
  useHotkeys(ready && !leaving, {
    close: closeTopmost,
    search: openSearch,
    read: readSelected,
  });
  useAppearance(city, {
    summary,
    revealed,
    mode,
    filter,
    timeline: timelineDay,
    selection,
    preview,
    traced: path.traced,
    cycle: shownCycle,
    scope: scope.ids,
  });

  function onHover(target: EngineTarget) {
    const overLink = target?.type === "Link" || target?.type === "Bundle";
    if (canvas.current) canvas.current.style.cursor = overLink ? "pointer" : "";
    const inTree = tool === "files" && target?.type === "Building";
    setHovered((inTree && city.current?.list[target.index]) || null);
  }

  function onSelect(target: EngineTarget) {
    const next = city.current ? toSelection(city.current, target) : NOTHING;
    const nextId = next.type === "Building" ? next.data.id : null;
    const carried = carriedId.current;
    if (carried && !nextId) return;
    loader.dismissError();
    setSelection(next);
    if (!carried || nextId !== carried) {
      setTab("about");
      setModeOpen(false);
      setCardOnTop(next.type !== "None");
    }
    const keepDock = nextId !== null && nextId === keepDockFor.current;
    keepDockFor.current = null;
    pickedId.current = nextId;
    carriedId.current = null;
    if (next.type !== "Building") return path.dropTrace();
    if (!keepDock) setSource((open) => open && sourceTarget(next.data));
    setSeen((before) => new Set(before).add(next.data.id));
    path.traceTo(next.data.id);
  }

  function onCity() {
    if (!city.current) return;
    setSummary(city.current.summary);
    setBuildings(city.current.list);
    setScales(city.current.scales);
    setCityLoads((n) => n + 1);
    clearPath();
    rememberCity({ host, owner, repo });
    const inScope = scope.folder
      ? buildingsUnder(city.current.list, scope.folder)
      : [];
    if (inScope.length === 0) pinFolder(null);

    const first = !restored.current;
    const picked = carriedId.current;
    const camera = first ? initial.camera : camera_state();
    restored.current = true;
    if (picked) {
      if (source) keepDockFor.current = picked;
      flyTo(picked);
    } else if (first && inScope.length > 0 && !camera) {
      frameBuildings(framedIds(inScope, filter, timelineDay));
    }
    if (camera && (first || picked)) set_camera_state(camera);
  }

  function closeTopmost() {
    if (modeOpen) setModeOpen(false);
    else if (source) closeSource();
    else if (building && cardShown && tab !== "about") setTab("about");
    else if (tool && !cardShown) openTool(tool);
    else closeSelection();
  }

  function uncoverCity() {
    if (!fitsCity("panel", dock.cityWidth)) setSource(null);
  }

  function openSearch() {
    uncoverCity();
    searchInput.current?.focus();
  }

  function openTool(next: Tool) {
    uncoverCity();
    showTool(tool === next && !cardShown ? null : next);
    setPreview(null);
    setModeOpen(false);
  }

  function showTool(next: Tool | null) {
    const cyclesOnly = next === "cycles";
    setTool(next);
    setCardOnTop(false);
    if (filter.only_cycles !== cyclesOnly)
      setFilter((f) => ({ ...f, only_cycles: cyclesOnly }));
    if (!cyclesOnly) setCycle(null);
  }

  function showLinks(on: boolean) {
    uncoverCity();
    links.show(on);
  }

  function openLink(fromId: string, toId: string) {
    const link = city.current && linkBetween(city.current, fromId, toId);
    if (!link) return;
    path.dropTrace();
    setSelection({ type: "Link", data: startingFrom(link, fromId) });
  }

  const pick = useCallback(
    (nameOrId: string) => {
      const id = city.current && resolveSymbol(city.current, nameOrId);
      if (id) flyTo(id);
    },
    [flyTo],
  );

  const pickInTree = useCallback(
    (id: string) => {
      setPreview(null);
      pick(id);
    },
    [pick],
  );

  const pickInDock = useCallback(
    (id: string) => {
      keepDockFor.current = id;
      setPreview(null);
      pick(id);
    },
    [pick],
  );

  const openSourceRow = useCallback((rowId: string, kind: RowKind) => {
    const building = city.current?.buildings.get(rowId);
    if (kind === "building" && building) setSource(sourceTarget(building));
    else setSource({ file: rowId, line: null });
  }, []);

  const pinScope = useCallback(
    (next: string | null) => {
      pinFolder(next);
      if (!next) return;
      deselect();
      setCycle(null);
      clearPath();
    },
    [pinFolder, deselect, clearPath],
  );

  function openFolder(next: string) {
    showTool("files");
    pinScope(next);
  }

  function readSelected() {
    if (building && !source) setSource(sourceTarget(building));
  }

  function closeSource() {
    setSource(null);
    setPreview(null);
  }

  // The focused folder is a view filter, like the filters, so reset keeps it.
  function reset() {
    reset_camera();
    deselect();
    setCycle(null);
    clearPath();
  }

  function closeSelection() {
    deselect();
    setTab("about");
    clearPath();
  }

  function toggleHistory() {
    if (historyOpen) setTimelineDay(null);
    setHistoryOpen(!historyOpen);
  }

  function showCycle(next: FocusedCycle | null) {
    deselect();
    clearPath();
    setCycle(next);
  }

  function regenerate(level: string) {
    setSelection(NOTHING);
    void loader.regenerate(level);
  }

  function actOnBuilding(action: Action, target: BuildingInfo) {
    if (action === "path") path.start(target);
    if (action === "explain") explanation.toggle();
    if (action !== "code") return;
    if (holdsCodeOf(source, target)) closeSource();
    else setSource(sourceTarget(target));
  }

  function actOnDistrict(
    action: Action,
    { name, top_buildings }: DistrictInfo,
  ) {
    if (action === "files") {
      setFilter((f) => ({ ...f, district: name }));
      showTool("explore");
    }
    if (action === "zoom") {
      const inside = buildings.filter((b) => b.district_name === name);
      frameBuildings(inside.map((b) => b.id));
    }
    if (action === "biggest" && top_buildings[0]) pick(top_buildings[0].id);
  }

  function actOnLink(action: Action, link: LinkInfo) {
    if (action === "from") pick(link.a.id);
    if (action === "to") pick(link.b.id);
  }

  function act(action: Action) {
    if (selection.type === "Building") actOnBuilding(action, selection.data);
    if (selection.type === "District") actOnDistrict(action, selection.data);
    if (selection.type === "Link") actOnLink(action, selection.data);
  }

  const cover = useLingering(revealed ? null : true, COVER_FADE_MS);
  const slot = useSwap(leftSlot(cardShown, tool));
  const wideSlot = slot.value === "explore";
  const cardSlot = slot.value === "card";
  const panel = cardSlot ? tool : slot.value;
  const card = useLingering(selection.type === "None" ? null : selection);
  const openSource = useLingering(source, DOCK_SLIDE_MS).value;

  const narrow = !fitsCity("status", dock.cityWidth);
  const quietNow = reading && !path.anchor && !shownCycle;
  const statusWanted = loader.busy || loader.error || !(narrow || quietNow);
  const status =
    summary && statusWanted
      ? statusLine({
          loading: loader.busy ? stageLabel(loader.stage) : null,
          error: loader.error,
          anchorName: path.anchor?.name ?? null,
          path: path.traced?.info ?? null,
          cycleSize: shownCycle ? shownCycle.loop.length : null,
          history: historyAt(summary, buildings, timelineDay),
          filtered: filteredBy(filter, buildings),
          selection,
          cycles: summary.cycles.length,
        })
      : null;

  const widths = {
    "--dock-width": `${dock.width}px`,
    "--city-width": `${dock.cityWidth}px`,
  } as CSSProperties;
  const slide =
    dock.motion === "sliding"
      ? "ease-snappy transition-[translate] duration-300"
      : "";
  const besideDock = reading
    ? "-translate-x-[calc(var(--dock-width)+0.375rem)]"
    : "";

  return (
    <div className="bg-paper grid h-dvh w-screen grid-cols-[3rem_minmax(0,1fr)] gap-1.5 overflow-clip p-1.5 select-none max-sm:grid-cols-1 max-sm:grid-rows-[minmax(0,1fr)_2.875rem]">
      {ready && revealed && (
        <Toolbar
          tool={tool}
          links={links.shown}
          kinds={links.kinds}
          hasCycles={summary.cycles.length > 0}
          onSearch={openSearch}
          onTool={openTool}
          onLinks={showLinks}
          onKinds={links.showKinds}
          onLeave={() => setLeaving(true)}
        />
      )}
      <main
        ref={frame}
        style={widths}
        className={`rounded-frame relative isolate col-start-2 row-start-1 origin-[80%_50%] overflow-clip max-sm:col-start-1 max-sm:origin-top ${revealed ? "motion-safe:animate-settle" : ""} ${dock.motion === "settling" ? "settle-dock" : ""}`}
      >
        <div
          className={`absolute inset-0 isolate overflow-clip bg-black ${slide} ${reading ? "-translate-x-[calc(var(--dock-width)/2)]" : ""}`}
        >
          <canvas
            ref={canvas}
            id="bevy-canvas"
            className="h-full w-full touch-none outline-none"
            onContextMenu={(e) => e.preventDefault()}
          />
          {ready && <DistrictLabels districts={summary.districts} />}
          {ready && <HudShade bottom={historyOpen} />}
        </div>

        {ready && (
          <div className="pointer-events-none absolute inset-0">
            <div className="pointer-events-auto absolute top-4 left-4 z-40">
              <CityHeader
                owner={owner}
                repo={repo}
                summary={summary}
                compact={!fitsCity("counts", dock.cityWidth)}
                onCycles={() => openTool("cycles")}
              />
            </div>

            <div
              className={`pointer-events-auto absolute top-4 right-4 z-40 ${slide} ${besideDock}`}
            >
              <ViewBar
                summary={summary}
                mode={mode}
                modeOpen={modeOpen}
                day={timelineDay}
                historyOpen={historyOpen}
                cityWidth={dock.cityWidth}
                onMode={setMode}
                onModeOpen={setModeOpen}
                onHistory={toggleHistory}
                onLegend={() => openTool("legend")}
              />
            </div>

            <SideColumn
              panel={panel}
              wide={wideSlot}
              raised={narrow && (historyOpen || status !== null)}
              leaving={slot.leaving}
              search={
                <SearchBar
                  summary={summary}
                  folders={folders}
                  inputRef={searchInput}
                  onPick={pick}
                  onFolder={openFolder}
                />
              }
              card={
                cardSlot && (
                  <InspectorPanel
                    selection={card.value ?? selection}
                    tab={tab}
                    pressed={{
                      code: building !== null && holdsCodeOf(source, building),
                      path: pathStart?.isHere ?? false,
                      explain: explanation.text !== null || explanation.loading,
                      explaining: explanation.loading,
                    }}
                    ranks={ranks}
                    openFile={source?.file ?? null}
                    pathStart={pathStart}
                    colorOf={colorOf}
                    explanation={explanation}
                    onTab={setTab}
                    onAction={act}
                    onClose={closeSelection}
                    onPick={pick}
                    onLink={openLink}
                    onFolder={openFolder}
                    onOpen={setSource}
                    onCancelPath={clearPath}
                  />
                )
              }
            >
              {panel === "leaders" && (
                <LeadersList
                  title={leaderTitle(mode)}
                  mode={mode}
                  buildings={top}
                  selectedId={selectedId}
                  seen={seen}
                  onPick={pick}
                />
              )}
              {panel === "files" && (
                <FileTreePanel
                  root={fileTree}
                  visible={visible}
                  selection={selection}
                  hovered={hovered}
                  scope={shownFolder}
                  scopeSummary={scope.summary}
                  colorOf={colorOf}
                  folderColor={folderColor}
                  onPick={pickInTree}
                  onScope={pinScope}
                  onPreview={setPreview}
                  onSource={openSourceRow}
                />
              )}
              {panel === "explore" && (
                <ExplorePanel
                  summary={summary}
                  buildings={shown}
                  filter={filter}
                  scope={shownFolder}
                  onFilter={setFilter}
                  onPick={pick}
                />
              )}
              {panel === "cycles" && (
                <CycleList
                  cycles={summary.cycles}
                  active={shownCycle?.id ?? null}
                  loops={shownCycle?.loops ?? []}
                  loop={shownCycle?.loop ?? null}
                  nameOf={(id) => city.current?.buildings.get(id)?.name ?? id}
                  onCycle={(id) =>
                    showCycle(toggledCycle(summary.cycles, cycle, id))
                  }
                  onLoop={(loop) => showCycle(cycle && { ...cycle, loop })}
                />
              )}
              {panel === "legend" && (
                <LegendPanel summary={summary} mode={mode} />
              )}
              {panel === "settings" && (
                <SettingsPanel
                  running={loader.running}
                  onReset={reset}
                  onRegenerate={regenerate}
                />
              )}
            </SideColumn>

            <CityFooter
              summary={summary}
              narrow={narrow}
              besidePanel={wideSlot}
              besideCode={reading}
              status={status}
              busy={loader.busy}
              share={stageShare(loader.stage)}
              day={timelineDay}
              historyOpen={historyOpen}
              onDay={setTimelineDay}
            />

            <div
              className={`pointer-events-auto absolute right-4 bottom-4 z-30 ${slide} ${besideDock}`}
            >
              <CameraControls canvas={canvas} />
            </div>
            <Tooltip
              linksOnly={selection.type !== "None"}
              describe={(t) => city.current && hoverInfo(city.current, t)}
            />
          </div>
        )}

        {ready && (
          <DockSlide
            open={reading}
            width={dock.width}
            onDrag={dock.drag}
            onResize={dock.resize}
            onReset={dock.reset}
          >
            {openSource && (
              <SourceDock
                target={openSource}
                repoUrl={repoUrl}
                commit={loader.commit}
                reload={cityLoads}
                refetching={loader.busy}
                spans={spanIndex.get(openSource.file)}
                selectedId={selectedId}
                colorOf={colorOf}
                onOpen={setSource}
                onSelect={pickInDock}
                onPreview={setPreview}
                onRefetch={() => void loader.regenerate("city")}
                onFolder={openFolder}
                onClose={closeSource}
              >
                {building && (
                  <BuildingStrip
                    info={building}
                    color={colorOf(building)}
                    tab={dockTab}
                    openFile={openSource.file}
                    ranks={ranks}
                    pathStart={pathStart}
                    explanation={explanation}
                    onTab={setDockTab}
                    onOpen={setSource}
                    onPick={pick}
                    onLink={openLink}
                    onPath={() => path.start(building)}
                    onCancelPath={clearPath}
                    onExplain={explanation.toggle}
                  />
                )}
              </SourceDock>
            )}
          </DockSlide>
        )}
      </main>
      {cover.value && (
        <CityLoading
          owner={owner}
          repo={repo}
          stage={loader.stage}
          error={loader.error}
          leaving={cover.leaving}
        />
      )}
      {leaving && (
        <LeaveDialog
          owner={owner}
          repo={repo}
          onStay={() => setLeaving(false)}
        />
      )}
    </div>
  );
}
