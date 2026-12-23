import { useEffect, useState } from "react";

import { useEngineEvents } from "../hooks/use-engine-events";
import type { HoverInfo } from "../types";
import type { EngineTarget } from "../utils/city";

const CURSOR_GAP_PX = 14;

interface Point {
  x: number;
  y: number;
}

interface Props {
  linksOnly: boolean;
  describe: (target: EngineTarget) => HoverInfo | null;
}

export function Tooltip({ linksOnly, describe }: Props) {
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const [pos, setPos] = useState<Point | null>(null);

  useEngineEvents({ hover: (target) => setHover(describe(target)) });

  useEffect(() => {
    const onMove = (e: PointerEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  if (!hover || !pos || (linksOnly && hover.kind !== "link")) return null;
  return (
    <div
      className="bg-plate pointer-events-none fixed top-0 left-0 z-40 rounded-md px-2.5 py-1.5 text-xs text-white"
      style={{
        translate: `${pos.x + CURSOR_GAP_PX}px ${pos.y + CURSOR_GAP_PX}px`,
      }}
    >
      <div className="font-label tracking-label uppercase">{hover.name}</div>
      <div className="text-[11px] opacity-75">{hover.detail}</div>
    </div>
  );
}
