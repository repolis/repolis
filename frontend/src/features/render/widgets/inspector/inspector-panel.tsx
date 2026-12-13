import type { SelectPayload } from "../../types";
import { BuildingInspector } from "./components/building-inspector";
import { BundleInspector } from "./components/bundle-inspector";
import { DistrictInspector } from "./components/district-inspector";
import { LinkInspector } from "./components/link-inspector";

interface Props {
  selection: SelectPayload;
  repoUrl: string;
  commit: string | null;
  onClose: () => void;
  onPick: (nameOrId: string) => void;
  onLink: (fromId: string, toId: string) => void;
  onAnchor: (buildingId: string) => void;
  onPath: (buildingId: string) => void;
  onFolder: (path: string) => void;
  anchorId: string | null;
}

export function InspectorPanel({
  selection,
  repoUrl,
  commit,
  onClose,
  onPick,
  onLink,
  onAnchor,
  onPath,
  onFolder,
  anchorId,
}: Props) {
  if (selection.type === "None") return null;

  return (
    <div className="absolute top-4 right-4 z-50 flex max-h-[calc(100vh-2rem)] w-80 flex-col gap-3 overflow-x-hidden overflow-y-auto rounded border border-gray-700 bg-gray-900/95 p-4 text-xs text-gray-200">
      <button
        onClick={onClose}
        className="absolute top-3 right-3 text-gray-500 hover:text-gray-200"
        title="Close (Esc)"
      >
        x
      </button>
      {selection.type === "Building" && (
        <BuildingInspector
          key={selection.data.id}
          info={selection.data}
          repoUrl={repoUrl}
          commit={commit}
          onPick={onPick}
          onLink={(other) => onLink(selection.data.id, other)}
          onAnchor={onAnchor}
          onPath={onPath}
          onFolder={onFolder}
          anchorId={anchorId}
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
  );
}
