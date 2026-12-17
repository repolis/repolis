import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { useParams } from "@tanstack/react-router";

import {
  focus_building,
  frame_buildings,
  load_city_data,
  reset_camera,
  set_appearance,
  set_camera_state,
  set_link_kinds,
  set_show_links,
} from "@/wasm/engine";

import { PathBanner } from "./components/path-banner";
import { SearchBar } from "./components/search-bar";
import { Tooltip } from "./components/tooltip";
import { useCityLoader } from "./hooks/use-city-loader";
import { useEngineEvents } from "./hooks/use-engine-events";
import { useUrlSync } from "./hooks/use-url-sync";
import type {
  BuildingInfo,
  CitySummary,
  FilterState,
  HoverInfo,
  LinkKinds,
  PathInfo,
  SelectPayload,
  SourceTarget,
} from "./types";
import { computeAppearance, type Group } from "./utils/appearance";
import {
  buildCity,
  hoverInfo,
  linkBetween,
  pathInfo,
  resolveSymbol,
  selection as toSelection,
  type City,
  type RawCity,
} from "./utils/city";
import { colorMode } from "./utils/color-modes";
import { css, ramp } from "./utils/colors";
import { buildFileTree, buildingsUnder, folderPaths } from "./utils/file-tree";
import { isVisible } from "./utils/filter";
import { closedLoop, shortestPath } from "./utils/graph";
import { startingFrom } from "./utils/links";
import { pinnedPath, splitCommit } from "./utils/permalink";
import { scopeSummary } from "./utils/scope";
import { spansByFile } from "./utils/source-lines";
import { sourceTarget } from "./utils/spans";
import { hottestLevel } from "./utils/tree-counts";
import { decodeView } from "./utils/url-state";
import { CycleList } from "./widgets/cycle-list";
import { DistrictLabels } from "./widgets/district-labels";
import type { RowKind } from "./widgets/file-tree/components/tree-row";
import { FileTreePanel } from "./widgets/file-tree/file-tree-panel";
import { InspectorPanel } from "./widgets/inspector/inspector-panel";
import { Legend } from "./widgets/legend";
import { SourceDock } from "./widgets/source-view/source-dock";
import { Timeline } from "./widgets/timeline";
import { TopTable } from "./widgets/top-table";
import { ViewControls, type SidePanel } from "./widgets/view-controls";

const NONE = new Set<string>();

function focusIn(city: City | null, id: string) {
  const at = city?.indexOf.get(id);
  if (at !== undefined) focus_building(at);
}

function frameIn(city: City | null, ids: string[]) {
  if (!city) return;
  const indices = ids.flatMap((id) => city.indexOf.get(id) ?? []);
  if (indices.length > 0) frame_buildings(new Uint32Array(indices));
}

// Fly to what can be seen; a folder hidden entirely by the filter still
// gets framed rather than ignored.
function framedIds(
  buildings: BuildingInfo[],
  filter: FilterState,
  day: number | null,
): string[] {
  const shown = buildings.filter((b) => isVisible(b, filter, day));
  return (shown.length > 0 ? shown : buildings).map((b) => b.id);
}

function visibleIds(
  buildings: BuildingInfo[],
  filter: FilterState,
  day: number | null,
): Set<string> {
  return new Set(
    buildings.filter((b) => isVisible(b, filter, day)).map((b) => b.id),
  );
}

const NOTHING: SelectPayload = { type: "None" };
const ALL_KINDS: LinkKinds = { calls: true, types: true };

function bundleGroup(selection: SelectPayload): Group | null {
  if (selection.type !== "Bundle") return null;
  const links = selection.data.links;
  return {
    members: new Set(links.flatMap((l) => [l.a.id, l.b.id])),
    arcs: links.map((l) => ({ from: l.a.id, to: l.b.id })),
  };
}

function highlightGroup(
  selection: SelectPayload,
  preview: string[] | null,
): Group | null {
  if (preview) return { members: new Set(preview), arcs: [] };
  return bundleGroup(selection);
}

function linkEnds(selection: SelectPayload): string[] {
  if (selection.type !== "Link") return [];
  return [selection.data.a.id, selection.data.b.id];
}

function highlightedPath(
  traced: TracedPath | null,
  focused: Cycle | null,
  selection: SelectPayload,
): string[] {
  if (traced) return traced.ids;
  if (focused) return closedLoop(focused.loop);
  return linkEnds(selection);
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

function isControl(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return isTyping(target) || ["BUTTON", "A"].includes(target.tagName);
}

function tooltipHover(
  selection: SelectPayload,
  hover: HoverInfo | null,
): HoverInfo | null {
  if (selection.type === "None" || hover?.kind === "link") return hover;
  return null;
}

interface Cycle {
  id: number;
  loops: string[][];
  loop: string[];
}

interface TracedPath {
  ids: string[];
  info: PathInfo;
}

export default function RenderPage() {
  const params = useParams({ from: "/city/$host/$owner/$repo" });
  const { host, owner } = params;
  const { repo, commit: pinned } = splitCommit(params.repo);
  const repoUrl = `https://${host}/${owner}/${repo}`;

  const [initial] = useState(() => decodeView(window.location.hash));
  const [mode, setMode] = useState(initial.mode);
  const [filter, setFilter] = useState(initial.filter);
  const [timelineDay, setTimelineDay] = useState(initial.timeline);
  const [links, setLinks] = useState(false);
  const [kinds, setKinds] = useState(ALL_KINDS);
  const [panel, setPanel] = useState<SidePanel | null>(
    initial.scope ? "files" : null,
  );
  const [scope, setScope] = useState(initial.scope);
  const [preview, setPreview] = useState<string[] | null>(null);
  const [cycle, setCycle] = useState<Cycle | null>(null);
  const [source, setSource] = useState<SourceTarget | null>(initial.source);
  const [cityLoads, setCityLoads] = useState(0);

  const [summary, setSummary] = useState<CitySummary | null>(null);
  const [buildings, setBuildings] = useState<BuildingInfo[]>([]);
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const [hovered, setHovered] = useState<BuildingInfo | null>(null);
  const [selection, setSelection] = useState<SelectPayload>(NOTHING);
  const [anchor, setAnchor] = useState<{ id: string; name: string } | null>(
    null,
  );
  const [path, setPath] = useState<TracedPath | null>(null);

  const city = useRef<City | null>(null);
  const restored = useRef(false);
  // A building picked from the dock's gutter, or restored from a URL that also
  // names a source line, is already where the dock should be, so selecting it
  // must not move the dock to the building's own file.
  const keepDockFor = useRef<string | null>(null);

  const loader = useCityLoader(repoUrl, pinned, (raw: RawCity) => {
    city.current = buildCity(raw);
    load_city_data(raw);
  });

  useEffect(() => {
    if (!loader.commit) return;
    const path = pinnedPath(host, owner, repo, loader.commit);
    if (path === window.location.pathname) return;
    const rest = window.location.search + window.location.hash;
    window.history.replaceState(null, "", path + rest);
  }, [host, owner, repo, loader.commit]);

  useEngineEvents({
    hover: (t) => {
      setHover(city.current && hoverInfo(city.current, t));
      const building = t?.type === "Building" && city.current?.list[t.index];
      setHovered(building || null);
    },
    select: (t) => {
      const next = city.current ? toSelection(city.current, t) : NOTHING;
      setSelection(next);
      setPath(null);
      const keepDock =
        next.type === "Building" && next.data.id === keepDockFor.current;
      keepDockFor.current = null;
      if (next.type === "Building" && !keepDock)
        setSource((open) => open && sourceTarget(next.data));
    },
    city: () => {
      if (!city.current) return;
      setSummary(city.current.summary);
      setBuildings(city.current.list);
      setCityLoads((n) => n + 1);
      setAnchor(null);
      setPath(null);
      const inScope = scope ? buildingsUnder(city.current.list, scope) : [];
      if (inScope.length === 0) setScope(null);

      if (!restored.current) {
        restored.current = true;
        if (initial.selected) {
          if (initial.source) keepDockFor.current = initial.selected;
          focusIn(city.current, initial.selected);
        } else if (inScope.length > 0 && !initial.camera)
          frameIn(city.current, framedIds(inScope, filter, timelineDay));
        if (initial.camera) set_camera_state(initial.camera);
      }
    },
  });

  const selectedId = selection.type === "Building" ? selection.data.id : null;
  useUrlSync(
    summary !== null,
    mode,
    filter,
    selectedId,
    timelineDay,
    scope,
    source,
  );
  const focused = filter.only_cycles ? cycle : null;

  const fileTree = useMemo(() => buildFileTree(buildings), [buildings]);
  const folders = useMemo(() => folderPaths(buildings), [buildings]);
  const spanIndex = useMemo(() => spansByFile(buildings), [buildings]);
  const scoped = useMemo(
    () => (scope ? buildingsUnder(buildings, scope) : []),
    [buildings, scope],
  );
  const scopeSet = useMemo(
    () => (scoped.length > 0 ? new Set(scoped.map((b) => b.id)) : null),
    [scoped],
  );
  const scopeInfo = useMemo(
    () => (scoped.length > 0 ? scopeSummary(scoped) : null),
    [scoped],
  );
  const visible = useMemo(
    () =>
      panel === "files" ? visibleIds(buildings, filter, timelineDay) : NONE,
    [panel, buildings, filter, timelineDay],
  );

  useEffect(() => {
    if (!summary || !city.current) return;
    const a = computeAppearance(city.current, {
      mode,
      filter,
      timeline: timelineDay,
      selectedId,
      // A tree hover answers "where is this?", so it overrides any path or
      // selection while it lasts.
      path: preview ? [] : highlightedPath(path, focused, selection),
      group: highlightGroup(selection, preview),
      scope: scopeSet,
    });
    set_appearance(a.colors, a.states, a.grounds, a.links);
  }, [
    summary,
    mode,
    filter,
    timelineDay,
    selectedId,
    path,
    focused,
    selection,
    preview,
    scopeSet,
  ]);

  function showKinds(next: LinkKinds) {
    setKinds(next);
    set_link_kinds(next.calls, next.types);
  }

  function showLinks(on: boolean) {
    setLinks(on);
    set_show_links(on);
    if (!on) showKinds(ALL_KINDS);
  }

  function openLink(fromId: string, toId: string) {
    const link = city.current && linkBetween(city.current, fromId, toId);
    if (!link) return;
    setPath(null);
    setSelection({ type: "Link", data: startingFrom(link, fromId) });
  }

  const pick = useCallback((nameOrId: string) => {
    const id = city.current && resolveSymbol(city.current, nameOrId);
    if (id) focusIn(city.current, id);
  }, []);

  const pickInTree = useCallback(
    (id: string) => {
      setPreview(null);
      pick(id);
    },
    [pick],
  );

  const colorOf = useCallback(
    (b: BuildingInfo) =>
      city.current ? css(colorMode(mode).color(b, city.current.scales)) : "",
    [mode],
  );

  const folderColor = useCallback(
    (list: BuildingInfo[]) => {
      const { level } = colorMode(mode);
      if (!level || !city.current) return null;
      const hottest = hottestLevel(list, level, city.current.scales);
      return hottest === null ? null : css(ramp(hottest));
    },
    [mode],
  );

  const openSourceRow = useCallback((rowId: string, kind: RowKind) => {
    const building = city.current?.buildings.get(rowId);
    if (kind === "building" && building) setSource(sourceTarget(building));
    else setSource({ file: rowId, line: null });
  }, []);

  const pickInDock = useCallback(
    (id: string) => {
      keepDockFor.current = id;
      setPreview(null);
      pick(id);
    },
    [pick],
  );

  function closeSource() {
    setSource(null);
    setPreview(null);
  }

  // Capture phase, so Esc closes the dock before the engine clears the
  // selection.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape" && source && !isTyping(e.target)) {
      e.stopPropagation();
      closeSource();
    } else if (
      e.key === "Enter" &&
      !source &&
      selection.type === "Building" &&
      !isControl(e.target)
    ) {
      setSource(sourceTarget(selection.data));
    }
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", listener, true);
    return () => window.removeEventListener("keydown", listener, true);
  }, []);

  function tracePathTo(to: string) {
    if (!city.current || !anchor) return;
    const query = {
      from_id: anchor.id,
      to_id: to,
      hops: shortestPath(city.current.adj, anchor.id, to),
    };
    setPath({ ids: query.hops, info: pathInfo(city.current, query) });
  }

  function pinAnchor(id: string) {
    setPath(null);
    if (!id) setAnchor(null);
    else if (selection.type === "Building")
      setAnchor({ id, name: selection.data.name });
  }

  function clearPath() {
    setAnchor(null);
    setPath(null);
  }

  // Read at click time, so pinScope stays one function across timeline steps
  // and the memoised tree rows are not all re-rendered on every frame.
  const framing = useRef({ buildings, filter, timelineDay });
  useEffect(() => {
    framing.current = { buildings, filter, timelineDay };
  });

  const pinScope = useCallback((next: string | null) => {
    setScope(next);
    if (!next) return;
    setSelection(NOTHING);
    setPath(null);
    setAnchor(null);
    setCycle(null);
    const { buildings, filter, timelineDay } = framing.current;
    const inside = buildingsUnder(buildings, next);
    frameIn(city.current, framedIds(inside, filter, timelineDay));
  }, []);

  function openFolder(next: string) {
    setPanel("files");
    pinScope(next);
  }

  // The focused folder is a view filter, like the filters, so reset keeps it.
  function reset() {
    reset_camera();
    setSelection(NOTHING);
    setCycle(null);
    clearPath();
  }

  function pickCycle(id: number) {
    setSelection(NOTHING);
    clearPath();
    const loops = summary?.cycles.find((c) => c.id === id)?.loops ?? [];
    setCycle(
      id === cycle?.id || loops.length === 0
        ? null
        : { id, loops, loop: loops[0] },
    );
  }

  const inspector =
    selection.type === "None" ? null : (
      <InspectorPanel
        docked={source !== null}
        selection={selection}
        repoUrl={repoUrl}
        commit={loader.commit}
        onClose={() => {
          setSelection(NOTHING);
          setPath(null);
        }}
        onPick={pick}
        onLink={openLink}
        onAnchor={pinAnchor}
        onPath={tracePathTo}
        onFolder={openFolder}
        onSource={(b) => setSource(sourceTarget(b))}
        anchorId={anchor?.id ?? null}
      />
    );

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-black">
      <div className="relative h-full min-w-0 flex-1">
        <canvas
          id="bevy-canvas"
          className="h-full w-full"
          style={{ cursor: hover?.kind === "link" ? "pointer" : undefined }}
          onContextMenu={(e) => e.preventDefault()}
        />

        {summary && !loader.error && (
          <>
            <DistrictLabels districts={summary.districts} />
            <SearchBar
              summary={summary}
              folders={folders}
              busy={loader.busy}
              onPick={pick}
              onFolder={openFolder}
              onReset={reset}
              onRegenerate={(level) => {
                setSelection(NOTHING);
                void loader.regenerate(level);
              }}
            />
            <ViewControls
              summary={summary}
              mode={mode}
              filter={filter}
              links={links}
              onMode={setMode}
              onFilter={setFilter}
              onLinks={showLinks}
              kinds={kinds}
              onKinds={showKinds}
              panel={panel}
              onPanel={(next) => {
                setPanel(next);
                setPreview(null);
              }}
            >
              {panel === "files" && (
                <FileTreePanel
                  root={fileTree}
                  visible={visible}
                  selection={selection}
                  hovered={hovered}
                  scope={scopeSet && scope}
                  scopeSummary={scopeInfo}
                  colorOf={colorOf}
                  folderColor={folderColor}
                  onPick={pickInTree}
                  onScope={pinScope}
                  onPreview={setPreview}
                  onSource={openSourceRow}
                />
              )}
              {panel === "table" && (
                <TopTable
                  buildings={(scoped.length > 0 ? scoped : buildings).filter(
                    (b) => isVisible(b, filter, timelineDay),
                  )}
                  scope={scopeSet && scope}
                  onPick={pick}
                />
              )}
            </ViewControls>
            {filter.only_cycles && (
              <CycleList
                cycles={summary.cycles}
                active={focused?.id ?? null}
                loops={focused?.loops ?? []}
                loop={focused?.loop ?? null}
                nameOf={(id) => city.current?.buildings.get(id)?.name ?? id}
                onCycle={pickCycle}
                onLoop={(loop) => {
                  setSelection(NOTHING);
                  clearPath();
                  setCycle(cycle && { ...cycle, loop });
                }}
              />
            )}
            {!source && inspector}
            <PathBanner
              anchorName={anchor?.name ?? null}
              path={path?.info ?? null}
              onClear={clearPath}
            />
            <Tooltip hover={tooltipHover(selection, hover)} />
            <div className="@container pointer-events-none absolute inset-x-3 bottom-2.5 z-40">
              <div className="grid grid-cols-1 items-end gap-3 @min-[33rem]:grid-cols-[minmax(0,1fr)_minmax(15rem,34rem)_minmax(16rem,1fr)]">
                <div className="font-mono text-[11px] text-white/80">
                  <span className="hidden @min-[64rem]:inline">
                    drag: orbit; scroll: zoom; WASD: pan; click: select; Esc:
                    clear; R: reset
                  </span>
                </div>
                <Timeline
                  summary={summary}
                  day={timelineDay}
                  onChange={setTimelineDay}
                />
                <Legend summary={summary} mode={mode} />
              </div>
            </div>
            {(loader.busy || !summary.refined) && (
              <div className="absolute bottom-16 left-1/2 z-40 -translate-x-1/2 rounded border border-gray-700 bg-gray-900/95 px-3 py-1.5 text-xs text-gray-300">
                {loader.status}
              </div>
            )}
          </>
        )}
      </div>

      {summary && !loader.error && source && (
        <SourceDock
          target={source}
          repoUrl={repoUrl}
          commit={loader.commit}
          reload={cityLoads}
          spans={spanIndex.get(source.file)}
          selected={selection.type === "Building" ? selection.data : null}
          colorOf={colorOf}
          details={inspector}
          onOpen={setSource}
          onSelect={pickInDock}
          onPreview={setPreview}
          onRefetch={() => void loader.regenerate("city")}
          onFolder={openFolder}
          onClose={closeSource}
        />
      )}

      {(!summary || loader.error) && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="w-80 rounded border border-gray-700 bg-gray-900 p-5 text-sm text-gray-200">
            <div className="font-semibold text-white">
              {owner}/{repo}
            </div>
            {loader.error ? (
              <div className="mt-2 text-red-400">{loader.error}</div>
            ) : (
              <>
                <div className="mt-2 text-gray-400">{loader.status}</div>
                <div className="mt-3 h-1 w-full overflow-hidden rounded bg-gray-800">
                  <div className="h-full w-1/3 animate-pulse rounded bg-gray-500" />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
