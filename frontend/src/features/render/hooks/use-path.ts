import { useCallback, useState, type RefObject } from "react";

import type { PathStart } from "../components/building-details/path-note";
import type { BuildingInfo } from "../types";
import { pathInfo, type City } from "../utils/city";
import { shortestPath } from "../utils/graph";
import type { TracedPath } from "../utils/highlight";

interface Anchor {
  id: string;
  name: string;
}

export function usePath(city: RefObject<City | null>) {
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const [traced, setTraced] = useState<TracedPath | null>(null);

  function start(building: BuildingInfo) {
    setTraced(null);
    if (anchor?.id === building.id) setAnchor(null);
    else setAnchor({ id: building.id, name: building.name });
  }

  function traceTo(id: string) {
    if (!city.current || !anchor || anchor.id === id) return setTraced(null);
    const query = {
      from_id: anchor.id,
      to_id: id,
      hops: shortestPath(city.current.adj, anchor.id, id),
    };
    setTraced({ ids: query.hops, info: pathInfo(city.current, query) });
  }

  const clear = useCallback(() => {
    setAnchor(null);
    setTraced(null);
  }, []);

  function startSeenFrom(selectedId: string | null): PathStart | null {
    if (!anchor) return null;
    return {
      name: anchor.name,
      isHere: anchor.id === selectedId,
      path: traced?.info ?? null,
    };
  }

  return {
    anchor,
    traced,
    start,
    traceTo,
    dropTrace: () => setTraced(null),
    clear,
    startSeenFrom,
  };
}
