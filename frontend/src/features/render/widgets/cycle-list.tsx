import { Drawer } from "../components/drawer";
import type { CycleInfo } from "../types";
import { closedLoop } from "../utils/graph";

interface Props {
  cycles: CycleInfo[];
  active: number | null;
  loops: string[][];
  loop: string[] | null;
  nameOf: (id: string) => string;
  onCycle: (id: number) => void;
  onLoop: (loop: string[]) => void;
}

export function CycleList({
  cycles,
  active,
  loops,
  loop,
  nameOf,
  onCycle,
  onLoop,
}: Props) {
  return (
    <Drawer title="Dependency cycles" note={`${cycles.length} found`}>
      <div className="-mx-2 flex min-h-0 flex-col overflow-y-auto">
        {cycles.map((c) => (
          <div key={c.id} className="border-paper/10 border-t">
            <button
              onClick={() => onCycle(c.id)}
              className={`hover:bg-paper/10 w-full cursor-pointer px-2 py-1.5 text-left ${c.id === active ? "bg-paper/10" : ""}`}
            >
              <div className="text-danger-soft">
                Cycle {c.id}: {c.size} buildings, {c.namespaces} modules
              </div>
              {c.id !== active && (
                <div className="font-code truncate text-[11px] text-white/60">
                  {c.members.map(nameOf).join(", ")}
                </div>
              )}
            </button>

            {c.id === active &&
              loops.map((l, i) => (
                <button
                  key={i}
                  onClick={() => onLoop(l)}
                  className={`hover:bg-paper/10 font-code block w-full cursor-pointer px-2 py-1 text-left text-[11px] ${l === loop ? "text-white" : "text-white/60"}`}
                >
                  {l === loop ? (
                    closedLoop(l).map((id, k) => (
                      <div key={k} className="break-all">
                        {k > 0 && (
                          <span className="text-danger-soft">{"-> "}</span>
                        )}
                        {nameOf(id)}
                      </div>
                    ))
                  ) : (
                    <div className="truncate">
                      {closedLoop(l).map(nameOf).join(" -> ")}
                    </div>
                  )}
                </button>
              ))}
          </div>
        ))}
      </div>
    </Drawer>
  );
}
