import type { ReactNode } from "react";

import type { LineRange } from "../../../utils/source-lines";
import { LINE_HEIGHT_PX } from "./code-line";

interface Props {
  range: LineRange;
  children: ReactNode;
}

export function LineBlock({ range, children }: Props) {
  const height = (range.end - range.start) * LINE_HEIGHT_PX;
  return (
    <div
      className="[content-visibility:auto]"
      style={{ containIntrinsicHeight: height }}
    >
      {children}
    </div>
  );
}
