import { memo } from "react";

import type { LineRange, OwnedSpan } from "../../../utils/source-lines";
import { GutterCell } from "./gutter-cell";
import { LineBlock } from "./line-block";

interface Props {
  range: LineRange;
  owners: (OwnedSpan | null)[];
  stripes: (string | null)[];
  complexity: Map<number, number>;
  marked: number | null;
  onLine: (line: number) => void;
  onOwner: (line: number) => void;
  onOwnerHover: (line: number | null) => void;
}

export const GutterBlock = memo(function GutterBlock({
  range,
  owners,
  stripes,
  complexity,
  marked,
  onLine,
  onOwner,
  onOwnerHover,
}: Props) {
  return (
    <LineBlock range={range}>
      {stripes.slice(range.start, range.end).map((stripe, i) => {
        const line = range.start + i + 1;
        return (
          <GutterCell
            key={line}
            line={line}
            marked={marked === line}
            stripe={stripe}
            owner={owners[line - 1]?.building.name ?? null}
            complexity={complexity.get(line) ?? null}
            onLine={onLine}
            onOwner={onOwner}
            onOwnerHover={onOwnerHover}
          />
        );
      })}
    </LineBlock>
  );
});
