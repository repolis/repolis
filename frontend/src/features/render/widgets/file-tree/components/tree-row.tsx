import { memo, useEffect, useRef } from "react";

import type { DistrictShare } from "../../../utils/tree-counts";
import type { RowItem } from "../../../utils/tree-rows";
import { DistrictStrip } from "./district-strip";

const INDENT_PX = 12;
const BASE_PADDING_PX = 6;

export type RowKind = RowItem["kind"];

function caret(open: boolean | undefined): string {
  if (open === undefined) return "";
  return open ? "v" : ">";
}

function rowColor(active: boolean, faded: boolean): string {
  if (active) return "bg-gray-700 text-white";
  if (faded) return "text-gray-600";
  return "text-gray-300";
}

// Not scrollIntoView: that also scrolls the overflow-hidden page behind the
// canvas when the panel reaches past the viewport.
function scrollWithin(row: HTMLElement) {
  const list = row.parentElement;
  if (!list) return;
  const top = row.offsetTop;
  const bottom = top + row.offsetHeight;
  if (top < list.scrollTop) list.scrollTop = top;
  else if (bottom > list.scrollTop + list.clientHeight)
    list.scrollTop = bottom - list.clientHeight;
}

interface Props {
  rowId: string;
  kind: RowKind;
  depth: number;
  open?: boolean;
  label: string;
  detail?: string;
  count?: string;
  dot?: string | null;
  spread?: DistrictShare[];
  active: boolean;
  marked: boolean;
  faded: boolean;
  title: string;
  focusPath: string | null;
  focused: boolean;
  onActivate: (rowId: string, kind: RowKind) => void;
  onPreview: (rowId: string, kind: RowKind) => void;
  onFocus: (path: string) => void;
}

export const TreeRow = memo(function TreeRow({
  rowId,
  kind,
  depth,
  open,
  label,
  detail,
  count,
  dot,
  spread,
  active,
  marked,
  faded,
  title,
  focusPath,
  focused,
  onActivate,
  onPreview,
  onFocus,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active && ref.current) scrollWithin(ref.current);
  }, [active]);

  return (
    <div
      ref={ref}
      onMouseEnter={() => onPreview(rowId, kind)}
      onFocus={() => onPreview(rowId, kind)}
      className={`group flex items-center gap-1.5 pr-2 hover:bg-gray-800 ${rowColor(active, faded)} ${marked ? "ring-1 ring-sky-400/70 ring-inset" : ""}`}
    >
      <button
        onClick={() => onActivate(rowId, kind)}
        title={title}
        aria-expanded={open}
        style={{ paddingLeft: BASE_PADDING_PX + depth * INDENT_PX }}
        className="flex min-w-0 flex-1 items-center gap-1.5 py-0.5 text-left outline-none focus-visible:bg-gray-800"
      >
        <span className="w-2 shrink-0 text-gray-500" aria-hidden>
          {caret(open)}
        </span>
        {dot && (
          <span
            className="h-2 w-2 shrink-0 rounded-sm"
            style={{ background: dot }}
            aria-hidden
          />
        )}
        <span className="truncate font-mono">{label}</span>
        {detail && (
          <span className="shrink-0 truncate text-[10px] text-gray-500">
            {detail}
          </span>
        )}
      </button>
      {focusPath !== null && (
        <button
          onClick={() => onFocus(focusPath)}
          title={
            focused ? "Stop focusing" : "Dim the rest of the city and fly here"
          }
          aria-pressed={focused}
          className={`shrink-0 text-[10px] ${
            focused
              ? "text-sky-300"
              : "text-gray-500 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 hover:text-gray-200"
          }`}
        >
          focus
        </button>
      )}
      {spread && <DistrictStrip spread={spread} />}
      {count && (
        <span className="min-w-10 shrink-0 text-right text-[10px] text-gray-500 tabular-nums">
          {count}
        </span>
      )}
    </div>
  );
});
