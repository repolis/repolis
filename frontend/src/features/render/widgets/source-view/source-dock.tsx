import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";

import { useSourceFile, type SourceState } from "../../hooks/use-source-file";
import type { BuildingInfo, SourceTarget } from "../../types";
import { fileUrlAt } from "../../utils/host-links";
import {
  complexStarts,
  entryAt,
  lineOwners,
  outlineOf,
  type OwnedSpan,
} from "../../utils/source-lines";
import { CodeSkeleton } from "./components/code-skeleton";
import { CodeView } from "./components/code-view";
import { DockHeader } from "./components/dock-header";
import { SourceError } from "./components/source-error";
import { StatusBar } from "./components/status-bar";
import { SymbolMenu } from "./components/symbol-menu";

const NO_SPANS: OwnedSpan[] = [];

function placeIn(source: SourceState, line: number): string {
  if (source.status === "loading") return "Loading the file";
  if (source.status === "error") return "Not loaded";
  const total = source.file.lines.length;
  return `Line ${line.toLocaleString("en-US")} of ${total.toLocaleString("en-US")}`;
}

interface Props {
  target: SourceTarget;
  repoUrl: string;
  commit: string | null;
  reload: number;
  refetching: boolean;
  spans: OwnedSpan[] | undefined;
  selectedId: string | null;
  colorOf: (b: BuildingInfo) => string;
  onOpen: (target: SourceTarget) => void;
  onSelect: (id: string) => void;
  onPreview: (ids: string[] | null) => void;
  onRefetch: () => void;
  onFolder: (path: string) => void;
  onClose: () => void;
  children: ReactNode;
}

export function SourceDock({
  target,
  repoUrl,
  commit,
  reload,
  refetching,
  spans = NO_SPANS,
  selectedId,
  colorOf,
  onOpen,
  onSelect,
  onPreview,
  onRefetch,
  onFolder,
  onClose,
  children,
}: Props) {
  const { source, retry } = useSourceFile(repoUrl, commit, target.file, reload);
  const file = source.status === "ready" ? source.file : null;
  const [readLine, setReadLine] = useState(1);

  const lineCount = file?.lines.length ?? 0;
  const owners = useMemo(
    () => lineOwners(spans, lineCount),
    [spans, lineCount],
  );
  const outline = useMemo(() => outlineOf(spans), [spans]);
  const complexity = useMemo(() => complexStarts(spans), [spans]);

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
      aria-label="Source code"
      className="bg-panel rounded-frame font-body text-code-text selection:bg-code-selection flex h-full flex-col overflow-hidden text-xs select-text selection:text-white"
    >
      <DockHeader file={target.file} onFolder={onFolder} onClose={onClose}>
        {outline.length > 0 && (
          <SymbolMenu
            key={target.file}
            entries={outline}
            current={entryAt(outline, readLine)}
            onLine={showLine}
          />
        )}
      </DockHeader>
      {children}
      {source.status === "loading" && <CodeSkeleton key={target.file} />}
      {source.status === "error" && (
        <SourceError
          message={source.message}
          action={source.gone ? "Fetch again" : "Try again"}
          busy={refetching}
          onAction={source.gone ? onRefetch : retry}
        />
      )}
      {file && (
        <CodeView
          key={target.file}
          file={file}
          owners={owners}
          complexity={complexity}
          selectedId={selectedId}
          target={target}
          colorOf={colorOf}
          onRead={setReadLine}
          onLine={showLine}
          onOwner={selectOwner}
          onOwnerHover={previewOwner}
        />
      )}
      <StatusBar
        place={placeIn(source, readLine)}
        owner={owners[readLine - 1]?.building.name ?? null}
        language={file?.language ?? null}
        hostUrl={hostUrl}
      />
    </aside>
  );
}
