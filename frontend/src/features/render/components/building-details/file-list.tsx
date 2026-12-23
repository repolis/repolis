import type { BuildingInfo, SourceTarget } from "../../types";
import { filesOf } from "../../utils/spans";
import { plural } from "../../utils/tree-labels";

interface Props {
  info: BuildingInfo;
  openFile: string | null;
  onOpen: (target: SourceTarget) => void;
}

export function FileList({ info, openFile, onOpen }: Props) {
  return (
    <div className="flex flex-col">
      {filesOf(info).map((part) => (
        <button
          key={part.file}
          onClick={() => onOpen({ file: part.file, line: part.firstLine })}
          aria-current={part.file === openFile || undefined}
          title={part.file === openFile ? "Open now" : "Open this file"}
          className={`hover:bg-paper/10 focus-visible:outline-sun -mx-2 flex cursor-pointer items-baseline justify-between gap-3 rounded px-2 py-1 text-left focus-visible:outline-2 ${part.file === openFile ? "text-sun" : ""}`}
        >
          <span className="font-code break-all">{part.file}</span>
          <span className="shrink-0 text-white/60">
            {plural(part.count, "definition")}
          </span>
        </button>
      ))}
    </div>
  );
}
