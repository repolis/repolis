import { memo } from "react";

import type { CodeSegment } from "../../../types";
import type { LineRange, OwnedSpan } from "../../../utils/source-lines";
import { CodeLine } from "./code-line";
import { LineBlock } from "./line-block";

interface Props {
  range: LineRange;
  lines: CodeSegment[][];
  owners: (OwnedSpan | null)[];
  selectedId: string | null;
  marked: number | null;
}

export const CodeBlock = memo(function CodeBlock({
  range,
  lines,
  owners,
  selectedId,
  marked,
}: Props) {
  return (
    <LineBlock range={range}>
      {lines.slice(range.start, range.end).map((segments, i) => {
        const at = range.start + i;
        const owner = owners[at]?.building.id;
        return (
          <CodeLine
            key={at}
            segments={segments}
            owned={selectedId !== null && owner === selectedId}
            marked={marked === at + 1}
          />
        );
      })}
    </LineBlock>
  );
});
