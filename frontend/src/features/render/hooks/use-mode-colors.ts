import { useCallback } from "react";

import type { BuildingInfo } from "../types";
import { colorMode, type Scales } from "../utils/color-modes";
import { css, ramp } from "../utils/colors";
import { hottestLevel } from "../utils/tree-counts";

export function useModeColors(mode: string, scales: Scales | null) {
  const colorOf = useCallback(
    (b: BuildingInfo) => (scales ? css(colorMode(mode).color(b, scales)) : ""),
    [mode, scales],
  );

  const folderColor = useCallback(
    (buildings: BuildingInfo[]) => {
      const { level } = colorMode(mode);
      if (!level || !scales) return null;
      const hottest = hottestLevel(buildings, level, scales);
      return hottest === null ? null : css(ramp(hottest));
    },
    [mode, scales],
  );

  return { colorOf, folderColor };
}
