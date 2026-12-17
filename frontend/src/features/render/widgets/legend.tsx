import { useState } from "react";

import { Swatch } from "../components/swatch";
import type { CitySummary } from "../types";
import { colorMode } from "../utils/color-modes";
import { RAMP_CSS } from "../utils/colors";

interface Props {
  summary: CitySummary | null;
  mode?: string;
}

export function Legend({ summary, mode = "typology" }: Props) {
  const [open, setOpen] = useState(false);
  if (!summary) return null;

  const { help, ends, swatches } = colorMode(mode);

  return (
    <div className="pointer-events-auto w-64 justify-self-end rounded border border-gray-700 bg-gray-900/95 text-xs text-gray-200">
      <button
        className="flex w-full items-center justify-between px-3 py-2 text-left font-semibold"
        onClick={() => setOpen(!open)}
      >
        <span>{"Legend & stats"}</span>
        <span className="text-gray-500">{open ? "-" : "+"}</span>
      </button>

      {open && (
        <div className="flex flex-col gap-3 border-t border-gray-800 p-3">
          <div className="flex flex-col gap-1">
            <div className="text-[10px] tracking-wide text-gray-500 uppercase">
              Shape
            </div>
            <div className="text-gray-300">Height = functions</div>
            <div className="text-gray-300">Footprint = fields</div>
            <div className="text-gray-300">Pale = not edited recently</div>
            <div className="text-gray-300">
              Arcs darken and narrow toward the code being called
            </div>
            <div className="flex items-center gap-1.5 text-gray-300">
              <span className="inline-block h-0.5 w-3.5 rounded-sm bg-sky-400" />
              Blue arc = calls
            </div>
            <div className="flex items-center gap-1.5 text-gray-300">
              <span className="inline-block h-0.5 w-3.5 rounded-sm bg-emerald-400" />
              Green arc = field types only
            </div>
            <div className="flex items-center gap-1.5 text-gray-300">
              <span className="inline-block h-0.5 w-3.5 rounded-sm bg-red-500" />
              Red arc = dependency cycle
            </div>
            <div className="text-gray-300">
              Zoomed out, arcs between districts merge into bands
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {swatches ? (
              <>
                <div className="text-[10px] tracking-wide text-gray-500 uppercase">
                  Colour
                </div>
                <div className="text-gray-300">{help}</div>
                <div className="flex flex-wrap gap-1">
                  {swatches(summary).map(([label, color]) => (
                    <Swatch key={label} color={color} label={label} />
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="text-[10px] tracking-wide text-gray-500 uppercase">
                  Colour
                </div>
                <div className="text-gray-300">{help}</div>
                <div
                  className="mt-0.5 h-2 w-full rounded-sm"
                  style={{ background: RAMP_CSS }}
                />
                {ends && (
                  <div className="flex justify-between text-[10px] text-gray-500">
                    <span>{ends[0]}</span>
                    <span>{ends[1]}</span>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex flex-col gap-0.5 border-t border-gray-800 pt-2 text-[11px] text-gray-400">
            <div>
              {summary.total_buildings} entities ({summary.total_types} types,{" "}
              {summary.total_modules} modules)
            </div>
            <div>
              {summary.total_files} files, {summary.total_loc.toLocaleString()}{" "}
              lines
            </div>
            {summary.languages?.length > 0 && (
              <div>
                {summary.languages
                  .map(([name, n]) => `${name} ${n}`)
                  .join(", ")}
              </div>
            )}
            <div>
              {summary.total_methods} functions attributed, {summary.orphans}{" "}
              unattached
            </div>
            <div>
              by rule {summary.methods_by_rule}, by model{" "}
              {summary.methods_by_llm}, {summary.llm_calls} LLM calls
            </div>
            {summary.cycles?.length > 0 && (
              <div className="text-red-400">
                {summary.cycles.length} cross-module dependency{" "}
                {summary.cycles.length === 1 ? "cycle" : "cycles"} (
                {summary.cycles.map((c) => c.size).join(", ")} buildings)
              </div>
            )}
            {summary.skipped_dirs.length > 0 && (
              <div className="text-gray-500">
                skipped: {summary.skipped_dirs.slice(0, 3).join(", ")}
                {summary.skipped_dirs.length > 3
                  ? ` +${summary.skipped_dirs.length - 3}`
                  : ""}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
