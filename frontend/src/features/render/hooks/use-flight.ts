import { useCallback, type RefObject } from "react";

import { focus_building, frame_buildings } from "@/wasm/engine";

import type { City } from "../utils/city";

interface Flight {
  flyTo: (id: string) => void;
  frame: (ids: string[]) => void;
}

export function useFlight(city: RefObject<City | null>): Flight {
  const flyTo = useCallback(
    (id: string) => {
      const index = city.current?.indexOf.get(id);
      if (index !== undefined) focus_building(index);
    },
    [city],
  );

  const frame = useCallback(
    (ids: string[]) => {
      const indices = ids.flatMap((id) => city.current?.indexOf.get(id) ?? []);
      if (indices.length > 0) frame_buildings(new Uint32Array(indices));
    },
    [city],
  );

  return { flyTo, frame };
}
