import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useSourceFile } from "../../hooks/use-source-file";
import type { BuildingInfo, SourceTarget } from "../../types";
import { fileUrlAt } from "../../utils/host-links";
import {
  complexStarts,
  lineOwners,
  outlineOf,
  type OwnedSpan,
} from "../../utils/source-lines";
import { BuildingFiles } from "./components/building-files";
import { CodeView } from "./components/code-view";
import { DockHeader } from "./components/dock-header";
import { OutlineSelect } from "./components/outline-select";
import { ResizeHandle } from "./components/resize-handle";

const MIN_WIDTH_PX = 360;
const MAX_WIDTH_SHARE = 0.75;
const START_WIDTH_SHARE = 0.45;

function clampWidth(width: number): number {
  const widest = window.innerWidth * MAX_WIDTH_SHARE;
  return Math.min(Math.max(width, MIN_WIDTH_PX), widest);
}

const NO_SPANS: OwnedSpan[] = [];

interface Props {
  target: SourceTarget;
  repoUrl: string;
  commit: string | null;
  reload: number;
  spans: OwnedSpan[] | undefined;
  selected: BuildingInfo | null;
  colorOf: (b: BuildingInfo) => string;
  details: ReactNode;
  onOpen: (target: SourceTarget) => void;
  onSelect: (id: string) => void;
  onPreview: (ids: string[] | null) => void;
  onRefetch: () => void;
  onFolder: (path: string) => void;
  onClose: () => void;
}

export function SourceDock({
  target,
  repoUrl,
  commit,
  reload,
  spans = NO_SPANS,
  selected,
  colorOf,
  details,
  onOpen,
  onSelect,
  onPreview,
  onRefetch,
  onFolder,
  onClose,
}: Props) {
  const [width, setWidth] = useState(() =>
    clampWidth(window.innerWidth * START_WIDTH_SHARE),
  );
  const [detailsShown, setDetailsShown] = useState(true);
  useEffect(() => {
    const fitWindow = () => setWidth((current) => clampWidth(current));
    window.addEventListener("resize", fitWindow);
    return () => window.removeEventListener("resize", fitWindow);
  }, []);
  const source = useSourceFile(repoUrl, commit, target.file, reload);
  const file = source.status === "ready" ? source.file : null;

  const lineCount = file?.lines.length ?? 0;
  const owners = useMemo(
    () => lineOwners(spans, lineCount),
    [spans, lineCount],
  );
  const outline = useMemo(() => outlineOf(spans), [spans]);
  const complexity = useMemo(() => complexStarts(spans), [spans]);
  const resize = useCallback((next: number) => setWidth(clampWidth(next)), []);

  const { file: openFile } = target;
  const showLine = useCallback(
    (line: number) => onOpen({ file: openFile, line }),
    [onOpen, openFile],
  );
  const selectOwner = useCallback(
    (line: number) => {
      const owner = owners[line - 1];
      if (owner) onSelect(owner.building.id);
    },
    [owners, onSelect],
  );
  const previewed = useRef<string | null>(null);
  const previewOwner = useCallback(
    (line: number | null) => {
      const id = line === null ? null : (owners[line - 1]?.building.id ?? null);
      if (id === previewed.current) return;
      previewed.current = id;
      onPreview(id ? [id] : null);
    },
    [owners, onPreview],
  );

  const hostUrl = commit
    ? fileUrlAt(repoUrl, commit, target.file, target.line)
    : null;

  return (
    <aside
      style={{ width }}
      className="relative flex h-full shrink-0 flex-col border-l border-gray-700 bg-gray-950 text-xs text-gray-200"
    >
      <ResizeHandle onResize={resize} />
      {details && detailsShown && (
        <div className="max-h-[45%] shrink-0 overflow-y-auto border-b border-gray-700">
          {details}
        </div>
      )}
      <div className="flex shrink-0 flex-col gap-1.5 border-b border-gray-700 px-3 py-1.5">
        <DockHeader
          file={target.file}
          language={file?.language ?? null}
          hostUrl={hostUrl}
          hasDetails={Boolean(details)}
          detailsShown={detailsShown}
          onDetails={() => setDetailsShown(!detailsShown)}
          onFolder={onFolder}
          onClose={onClose}
        />
        {(outline.length > 0 || selected) && (
          <div className="flex min-w-0 items-center gap-3">
            {outline.length > 0 && (
              <OutlineSelect entries={outline} onLine={showLine} />
            )}
            {selected && (
              <BuildingFiles
                building={selected}
                openFile={target.file}
                onOpen={onOpen}
              />
            )}
          </div>
        )}
      </div>
      {source.status === "loading" && (
        <div className="p-3 text-gray-500">Loading...</div>
      )}
      {source.status === "error" && (
        <div className="flex flex-col items-start gap-2 p-3">
          <span className="text-red-400">{source.message}</span>
          {source.gone && (
            <button
              onClick={onRefetch}
              className="rounded border border-gray-700 px-2 py-1 text-gray-300 hover:border-gray-500"
            >
              Fetch again
            </button>
          )}
        </div>
      )}
      {file && (
        <CodeView
          file={file}
          owners={owners}
          complexity={complexity}
          selectedId={selected?.id ?? null}
          target={target}
          colorOf={colorOf}
          onLine={showLine}
          onOwner={selectOwner}
          onOwnerHover={previewOwner}
        />
      )}
    </aside>
  );
}
