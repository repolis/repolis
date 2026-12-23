import { useEffect, useRef } from "react";

import { label_positions } from "@/wasm/engine";

import { CountCell } from "../components/count-cell";
import type { DistrictInfo } from "../types";

const TOP_BAR_HEIGHT = 110;

interface Props {
  districts: DistrictInfo[];
}

export function DistrictLabels({ districts }: Props) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const p = label_positions();
      refs.current.forEach((el, i) => {
        if (!el) return;
        const x = p[i * 3];
        const y = p[i * 3 + 1];
        const alpha = y < TOP_BAR_HEIGHT ? 0 : (p[i * 3 + 2] ?? 0);
        el.style.opacity = String(alpha);
        if (alpha > 0)
          el.style.transform = `translate(${x}px, ${y}px) translateX(-50%)`;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return districts.map((d, i) => (
    <div
      key={d.id}
      ref={(el) => {
        refs.current[i] = el;
      }}
      className="bg-plate font-label tracking-label pointer-events-none absolute top-0 left-0 z-30 flex overflow-hidden rounded-sm text-[13px] whitespace-nowrap text-white uppercase opacity-0"
    >
      <span className="px-2 py-0.5">{d.name}</span>
      <CountCell count={d.building_count} />
    </div>
  ));
}
