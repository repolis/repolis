import type { IconName } from "../../../components/icon";
import type { SelectPayload } from "../../../types";
import { PanelButton } from "./panel-button";

export type Action =
  "code" | "path" | "explain" | "files" | "zoom" | "biggest" | "from" | "to";

export interface PressedActions {
  code: boolean;
  path: boolean;
  explain: boolean;
  explaining: boolean;
}

interface Tile {
  action: Action;
  icon: IconName;
  label: string;
  title: string;
  pressed?: boolean;
  busy?: boolean;
}

function buildingTiles(pressed: PressedActions): Tile[] {
  return [
    {
      action: "code",
      icon: "code",
      label: "Code",
      title: pressed.code ? "Close the code" : "Read its code next to the city",
      pressed: pressed.code,
    },
    {
      action: "path",
      icon: "path",
      label: "Path",
      title: pressed.path
        ? "Cancel the path"
        : "Start a dependency path here, then pick where it ends",
      pressed: pressed.path,
    },
    {
      action: "explain",
      icon: "text",
      label: "Explain",
      title: pressed.explain
        ? "Hide the explanation"
        : "Ask the model what it does, in words",
      pressed: pressed.explain,
      busy: pressed.explaining,
    },
  ];
}

const DISTRICT_TILES: Tile[] = [
  {
    action: "files",
    icon: "explore",
    label: "List",
    title: "List its buildings in a table",
  },
  { action: "zoom", icon: "zoom", label: "Zoom", title: "Fly to it" },
  {
    action: "biggest",
    icon: "building",
    label: "Biggest",
    title: "Open its largest building",
  },
];

const LINK_TILES: Tile[] = [
  {
    action: "from",
    icon: "back",
    label: "From",
    title: "Open the building on the left",
  },
  {
    action: "to",
    icon: "uses",
    label: "To",
    title: "Open the building on the right",
  },
];

function tilesFor(selection: SelectPayload, pressed: PressedActions): Tile[] {
  switch (selection.type) {
    case "Building":
      return buildingTiles(pressed);
    case "District":
      return DISTRICT_TILES;
    case "Link":
      return LINK_TILES;
    default:
      return [];
  }
}

interface Props {
  selection: SelectPayload;
  pressed: PressedActions;
  onAction: (action: Action) => void;
}

export function SelectionActions({ selection, pressed, onAction }: Props) {
  const tiles = tilesFor(selection, pressed);
  if (tiles.length === 0) return null;
  return (
    <div className="@container shrink-0">
      <div className="flex gap-2 *:flex-1">
        {tiles.map((t) => (
          <PanelButton
            key={t.action}
            icon={t.icon}
            label={t.label}
            title={t.title}
            pressed={t.pressed}
            busy={t.busy}
            onClick={() => onAction(t.action)}
          />
        ))}
      </div>
    </div>
  );
}
