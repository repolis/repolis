import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { BuildingInfo, FilterState } from "../types";
import { buildingsUnder } from "../utils/file-tree";
import { framedIds } from "../utils/filter";
import { scopeSummary } from "../utils/scope";

interface Options {
  initial: string | null;
  buildings: BuildingInfo[];
  filter: FilterState;
  day: number | null;
  frame: (ids: string[]) => void;
}

export function useScope({ initial, buildings, filter, day, frame }: Options) {
  const [folder, setFolder] = useState(initial);

  const inside = useMemo(
    () => (folder ? buildingsUnder(buildings, folder) : []),
    [buildings, folder],
  );
  const ids = useMemo(
    () => (inside.length > 0 ? new Set(inside.map((b) => b.id)) : null),
    [inside],
  );
  const summary = useMemo(
    () => (inside.length > 0 ? scopeSummary(inside) : null),
    [inside],
  );

  // Read at click time, so pin stays one function across timeline steps and
  // the memoised tree rows are not all re-rendered on every frame.
  const framing = useRef({ buildings, filter, day });
  useEffect(() => {
    framing.current = { buildings, filter, day };
  });

  const pin = useCallback(
    (next: string | null) => {
      setFolder(next);
      if (!next) return;
      const { buildings, filter, day } = framing.current;
      frame(framedIds(buildingsUnder(buildings, next), filter, day));
    },
    [frame],
  );

  return { folder, inside, ids, summary, pin };
}
