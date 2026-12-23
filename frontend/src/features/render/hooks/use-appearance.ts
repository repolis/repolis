import { useEffect, type RefObject } from "react";

import { set_appearance } from "@/wasm/engine";

import type { CitySummary, FilterState, SelectPayload } from "../types";
import { computeAppearance, rehearsed } from "../utils/appearance";
import type { City } from "../utils/city";
import {
  highlightedGroup,
  highlightedPath,
  type FocusedCycle,
  type TracedPath,
} from "../utils/highlight";

interface Look {
  summary: CitySummary | null;
  revealed: boolean;
  mode: string;
  filter: FilterState;
  timeline: number | null;
  selection: SelectPayload;
  preview: string[] | null;
  traced: TracedPath | null;
  cycle: FocusedCycle | null;
  scope: Set<string> | null;
}

export function useAppearance(city: RefObject<City | null>, look: Look) {
  const { summary, revealed, mode, filter, timeline } = look;
  const { selection, preview, traced, cycle, scope } = look;

  useEffect(() => {
    if (!summary || !city.current) return;
    const { colors, states, grounds, links } = computeAppearance(city.current, {
      mode,
      filter,
      timeline,
      selectedId: selection.type === "Building" ? selection.data.id : null,
      // A tree hover answers "where is this?", so it overrides any path or
      // selection while it lasts.
      path: preview ? [] : highlightedPath(selection, traced, cycle),
      group: highlightedGroup(selection, preview),
      scope,
    });
    set_appearance(
      colors,
      revealed ? states : rehearsed(states),
      grounds,
      links,
    );
  }, [
    city,
    summary,
    revealed,
    mode,
    filter,
    timeline,
    selection,
    preview,
    traced,
    cycle,
    scope,
  ]);
}
