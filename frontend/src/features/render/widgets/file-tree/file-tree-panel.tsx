import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
} from "react";

import type { BuildingInfo, SelectPayload } from "../../types";
import {
  fileCount,
  nodesByPath,
  pathsToFile,
  type FolderNode,
  type TreeNode,
} from "../../utils/file-tree";
import type { ScopeSummary } from "../../utils/scope";
import {
  countLabel,
  districtSpread,
  shownCounts,
  type DistrictShare,
} from "../../utils/tree-counts";
import {
  initiallyOpen,
  rowFor,
  toggled,
  withPaths,
} from "../../utils/tree-expansion";
import {
  buildingTitle,
  folderTitle,
  plural,
  standInDetail,
} from "../../utils/tree-labels";
import { rowKey, treeRows, type RowItem } from "../../utils/tree-rows";
import { TreeRow, type RowKind } from "./components/tree-row";

interface RowState {
  open: Set<string>;
  visible: Set<string>;
  shown: Map<string, number>;
  spreads: Map<string, DistrictShare[]>;
  folderDots: Map<string, string | null>;
  selectedId: string | null;
  marked: string | null;
  scope: string | null;
  colorOf: (b: BuildingInfo) => string;
}

function spreadsOf(nodes: Map<string, TreeNode>) {
  const spreads = new Map<string, DistrictShare[]>();
  for (const node of nodes.values()) {
    const spread = districtSpread(node.buildings);
    if (node.kind === "folder" || spread.length > 1)
      spreads.set(node.path, spread);
  }
  return spreads;
}

function buildingRowProps(
  row: Extract<RowItem, { kind: "building" }>,
  s: RowState,
) {
  const b = row.building;
  const file = row.standsInFor;
  return {
    label: file?.name ?? b.name,
    detail: file ? standInDetail(file.name, b.name) : undefined,
    dot: s.colorOf(b),
    active: b.id === s.selectedId,
    faded: !s.visible.has(b.id),
    title: buildingTitle(b),
    focusPath: file?.path ?? null,
    focused: file !== null && file.path === s.scope,
    hasSource: true,
  };
}

function nodeRowProps(
  row: Exclude<RowItem, { kind: "building" }>,
  s: RowState,
) {
  const node = row.node;
  const shown = s.shown.get(node.path) ?? 0;
  const spread = s.spreads.get(node.path);
  return {
    open: s.open.has(node.path),
    label: node.kind === "folder" ? `${node.name}/` : node.name,
    count: countLabel(shown, node.buildings.length),
    dot: s.folderDots.get(node.path),
    spread,
    active: false,
    faded: shown === 0,
    title: node.kind === "folder" ? folderTitle(node, spread ?? []) : node.path,
    focusPath: node.path,
    focused: node.path === s.scope,
    hasSource: node.kind === "file",
  };
}

function isStandInFor(row: RowItem, path: string | null): boolean {
  return row.kind === "building" && row.standsInFor?.path === path;
}

function rowProps(row: RowItem, s: RowState) {
  const key = rowKey(row);
  const props =
    row.kind === "building" ? buildingRowProps(row, s) : nodeRowProps(row, s);
  return {
    ...props,
    rowId: key,
    kind: row.kind,
    depth: row.depth,
    marked: key === s.marked || isStandInFor(row, s.marked),
  };
}

// Not scrollIntoView: that also scrolls the overflow-hidden page behind the
// canvas when the panel reaches past the viewport.
function scrollWithin(row: HTMLElement) {
  const list = row.parentElement;
  if (!list) return;
  const top = row.offsetTop;
  const bottom = top + row.offsetHeight;
  if (top < list.scrollTop) list.scrollTop = top;
  else if (bottom > list.scrollTop + list.clientHeight)
    list.scrollTop = bottom - list.clientHeight;
}

function scrollToRow(list: HTMLElement | null, rowId: string) {
  const row = list?.querySelector<HTMLElement>(
    `[data-row="${CSS.escape(rowId)}"]`,
  );
  if (row) scrollWithin(row);
}

function ancestorsOf(root: FolderNode, path: string): string[] {
  return pathsToFile(root, path).filter((p) => p !== path);
}

function scopeText(scope: string, summary: ScopeSummary): string {
  return `in ${scope}: ${plural(summary.count, "building")}; uses ${summary.uses} outside, used by ${summary.usedBy}`;
}

interface Props {
  root: FolderNode;
  visible: Set<string>;
  // The payload, not the building: clicking the selected building again is a
  // new payload, and should reveal its row even after its folder was closed.
  selection: SelectPayload;
  hovered: BuildingInfo | null;
  scope: string | null;
  scopeSummary: ScopeSummary | null;
  colorOf: (b: BuildingInfo) => string;
  folderColor: (buildings: BuildingInfo[]) => string | null;
  onPick: (id: string) => void;
  onScope: (path: string | null) => void;
  onPreview: (ids: string[] | null) => void;
  onSource: (rowId: string, kind: RowKind) => void;
}

export const FileTreePanel = memo(function FileTreePanel({
  root,
  visible,
  selection,
  hovered,
  scope,
  scopeSummary,
  colorOf,
  folderColor,
  onPick,
  onScope,
  onPreview,
  onSource,
}: Props) {
  const selected = selection.type === "Building" ? selection.data : null;
  const selectedId = selected?.id ?? null;
  const [open, setOpen] = useState(() =>
    initiallyOpen(root, [selected?.source_file ?? null, scope]),
  );
  const [matchingOnly, setMatchingOnly] = useState(false);
  const [revealedSelection, setRevealedSelection] = useState(selection);
  const [revealedScope, setRevealedScope] = useState(scope);
  const list = useRef<HTMLDivElement>(null);

  if (selection !== revealedSelection) {
    setRevealedSelection(selection);
    if (selected)
      setOpen((current) =>
        withPaths(current, pathsToFile(root, selected.source_file)),
      );
  }
  // Only the folders above it: focusing a row from the tree leaves that row
  // as it was, and search or the inspector path still bring it into view.
  if (scope !== revealedScope) {
    setRevealedScope(scope);
    if (scope)
      setOpen((current) => withPaths(current, ancestorsOf(root, scope)));
  }

  useEffect(() => {
    if (selection.type === "Building")
      scrollToRow(list.current, selection.data.id);
  }, [selection]);

  const nodes = useMemo(() => nodesByPath(root), [root]);
  const spreads = useMemo(() => spreadsOf(nodes), [nodes]);
  const folderDots = useMemo(
    () =>
      new Map(
        [...nodes.values()]
          .filter((n) => n.kind === "folder" || n.buildings.length > 1)
          .map((n) => [n.path, folderColor(n.buildings)]),
      ),
    [nodes, folderColor],
  );
  const shown = useMemo(() => shownCounts(root, visible), [root, visible]);
  const files = useMemo(() => fileCount(root.buildings), [root]);
  const hiding = visible.size < root.buildings.length;
  const onlyMatching = matchingOnly && hiding;

  const rows = useMemo(
    () =>
      treeRows(root, open, {
        keepNode: (n) => !onlyMatching || (shown.get(n.path) ?? 0) > 0,
        keepBuilding: (b) => !onlyMatching || visible.has(b.id),
      }),
    [root, open, onlyMatching, shown, visible],
  );

  const activate = useCallback(
    (rowId: string, kind: RowKind) => {
      if (kind === "building") onPick(rowId);
      else setOpen((current) => toggled(current, rowId));
    },
    [onPick],
  );
  const preview = useCallback(
    (rowId: string, kind: RowKind) => {
      if (kind === "building") onPreview([rowId]);
      else onPreview(nodes.get(rowId)?.buildings.map((b) => b.id) ?? null);
    },
    [nodes, onPreview],
  );
  const focus = useCallback(
    (path: string) => onScope(path === scope ? null : path),
    [scope, onScope],
  );

  const state: RowState = {
    open,
    visible,
    shown,
    spreads,
    folderDots,
    selectedId,
    marked: hovered
      ? rowFor(root, open, hovered.id, hovered.source_file)
      : null,
    scope,
    colorOf,
  };

  function leaveList(e: FocusEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget)) onPreview(null);
  }

  return (
    <div className="mt-1 flex min-h-0 flex-col rounded border border-gray-700 bg-gray-900/95">
      <div className="flex items-center gap-2 border-b border-gray-800 px-2 py-1.5">
        <span className="font-semibold text-gray-200">Files</span>
        <span className="text-gray-500">{plural(files, "file")}</span>
        {hiding && (
          <label className="flex items-center gap-1 text-gray-400">
            <input
              type="checkbox"
              checked={matchingOnly}
              onChange={(e) => setMatchingOnly(e.target.checked)}
            />
            matching only
          </label>
        )}
        <button
          onClick={() => setOpen(new Set())}
          className="ml-auto text-gray-500 hover:text-gray-200"
        >
          collapse
        </button>
      </div>

      {scope && scopeSummary && (
        <div className="flex items-start gap-2 border-b border-gray-800 px-2 py-1 text-sky-300">
          <span className="min-w-0 flex-1 font-mono break-all">
            {scopeText(scope, scopeSummary)}
          </span>
          <button
            onClick={() => onScope(null)}
            className="text-gray-500 hover:text-gray-200"
            aria-label="Stop focusing"
            title="Stop focusing"
          >
            x
          </button>
        </div>
      )}

      <div
        ref={list}
        className="relative min-h-0 overflow-y-auto py-1"
        onMouseLeave={() => onPreview(null)}
        onBlur={leaveList}
      >
        {rows.map((row) => (
          <TreeRow
            key={rowKey(row)}
            {...rowProps(row, state)}
            onActivate={activate}
            onPreview={preview}
            onFocus={focus}
            onSource={onSource}
          />
        ))}
      </div>
    </div>
  );
});
