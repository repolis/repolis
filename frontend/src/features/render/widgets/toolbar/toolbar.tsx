import type { LinkKinds } from "../../types";
import { KindToggle } from "./components/kind-toggle";
import { RailButton } from "./components/rail-button";

export type Tool = "files" | "explore" | "cycles" | "legend" | "settings";

interface Props {
  tool: Tool | null;
  links: boolean;
  kinds: LinkKinds;
  hasCycles: boolean;
  onSearch: () => void;
  onTool: (tool: Tool) => void;
  onLinks: (on: boolean) => void;
  onKinds: (kinds: LinkKinds) => void;
  onLeave: () => void;
}

export function Toolbar({
  tool,
  links,
  kinds,
  hasCycles,
  onSearch,
  onTool,
  onLinks,
  onKinds,
  onLeave,
}: Props) {
  return (
    <nav
      aria-label="Tools"
      className="relative z-10 col-start-1 row-start-1 flex flex-col items-center gap-0.5 max-sm:row-start-2 max-sm:flex-row max-sm:justify-between max-sm:px-1 max-sm:[--arrive-from:0_1.5rem]"
    >
      <RailButton
        icon="search"
        label="Search"
        detail="Find a building or folder by name. Press / anywhere."
        onClick={onSearch}
      />
      <RailButton
        icon="files"
        label="Files"
        detail="Walk the city as the repository's folders."
        pressed={tool === "files"}
        onClick={() => onTool("files")}
      />
      <RailButton
        icon="explore"
        label="Explore"
        detail="Filter the buildings and rank them in a table."
        pressed={tool === "explore"}
        onClick={() => onTool("explore")}
      />
      {hasCycles && (
        <RailButton
          icon="cycles"
          label="Cycles"
          detail="Modules that depend on each other in a loop."
          pressed={tool === "cycles"}
          onClick={() => onTool("cycles")}
        />
      )}
      <RailButton
        icon="links"
        label="Links"
        detail="Draw every dependency arc, not only the selection's."
        pressed={links}
        onClick={() => onLinks(!links)}
      />
      {links && (
        <div className="ease-snappy flex flex-col transition-[opacity,translate] duration-200 max-sm:hidden starting:-translate-y-1 starting:opacity-0">
          <KindToggle
            on={kinds.calls}
            label="calls"
            color="bg-sky-500"
            title="Arcs where one calls the other"
            onClick={() => onKinds({ ...kinds, calls: !kinds.calls })}
          />
          <KindToggle
            on={kinds.types}
            label="types"
            color="bg-emerald-500"
            title="Arcs where one has a field of the other's type"
            onClick={() => onKinds({ ...kinds, types: !kinds.types })}
          />
        </div>
      )}
      <RailButton
        icon="legend"
        label="Legend"
        detail="What the heights, colours and arcs mean."
        pressed={tool === "legend"}
        onClick={() => onTool("legend")}
      />
      <div className="mt-auto flex flex-col gap-0.5 max-sm:mt-0 max-sm:flex-row">
        <RailButton
          icon="settings"
          label="Settings"
          detail="Reset the view or build the city again."
          pressed={tool === "settings"}
          onClick={() => onTool("settings")}
        />
        <RailButton
          icon="leave"
          label="Leave"
          detail="Close this city. You are asked first."
          onClick={onLeave}
        />
      </div>
    </nav>
  );
}
