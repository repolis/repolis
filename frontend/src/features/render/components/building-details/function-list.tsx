import type { BuildingInfo, SourceTarget } from "../../types";
import { functionsOf } from "../../utils/spans";

interface Props {
  info: BuildingInfo;
  onOpen: (target: SourceTarget) => void;
}

export function FunctionList({ info, onOpen }: Props) {
  return (
    <div className="flex flex-col">
      <div className="flex justify-between pb-1 text-[11px] text-white/60">
        <span>Name</span>
        <span>Complexity</span>
      </div>
      {functionsOf(info.spans).map((f) => (
        <button
          key={`${f.file}:${f.start_line}:${f.name}`}
          onClick={() => onOpen({ file: f.file, line: f.start_line })}
          title={`Read it in ${f.file}, line ${f.start_line}`}
          className="font-code hover:bg-paper/10 focus-visible:outline-sun -mx-2 flex cursor-pointer items-baseline justify-between gap-3 rounded px-2 py-1 text-left focus-visible:outline-2"
        >
          <span className="text-code-function truncate">{f.name}</span>
          <span className="shrink-0 text-white/75 tabular-nums">
            {f.complexity}
          </span>
        </button>
      ))}
    </div>
  );
}
