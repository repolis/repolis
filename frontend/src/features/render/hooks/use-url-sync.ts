import { useEffect } from "react";

import { isClaimedByAnother } from "@/shared/city-page";
import { camera_state } from "@/wasm/engine";

import type { FilterState, SourceTarget } from "../types";
import { encodeView } from "../utils/url-state";

export function useUrlSync(
  active: boolean,
  mode: string,
  filter: FilterState,
  selected: string | null,
  timeline: number | null,
  scope: string | null,
  source: SourceTarget | null,
) {
  useEffect(() => {
    if (!active) return;
    const write = () => {
      if (isClaimedByAnother(window.location.pathname)) return;
      const base = window.location.pathname + window.location.search;
      const camera = camera_state() || null;
      const next =
        base +
        encodeView({
          mode,
          filter,
          selected,
          timeline,
          camera,
          scope,
          source,
        });
      if (next !== base + window.location.hash)
        window.history.replaceState(null, "", next);
    };
    write();
    const id = window.setInterval(write, 700);
    return () => window.clearInterval(id);
  }, [active, mode, filter, selected, timeline, scope, source]);
}
