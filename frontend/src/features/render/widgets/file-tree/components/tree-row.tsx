import { memo } from "react";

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
  if (active) return "bg-paper text-panel";
  if (faded) return "text-white/35 hover:bg-white/10";
  return "text-white/90 hover:bg-white/10";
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
  hasSource: boolean;
  onActivate: (rowId: string, kind: RowKind) => void;
  onPreview: (rowId: string, kind: RowKind) => void;
  onFocus: (path: string) => void;
  onSource: (rowId: string, kind: RowKind) => void;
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
  hasSource,
  onActivate,
  onPreview,
  onFocus,
  onSource,
}: Props) {
  return (
    <div
      data-row={rowId}
      onMouseEnter={() => onPreview(rowId, kind)}
      onFocus={() => onPreview(rowId, kind)}
      className={`group flex items-center gap-1.5 rounded-md pr-2 ${rowColor(active, faded)} ${marked ? "ring-sky-light/70 ring-1 ring-inset" : ""}`}
    >
      <button
        onClick={() => onActivate(rowId, kind)}
        title={title}
        aria-expanded={open}
        style={{ paddingLeft: BASE_PADDING_PX + depth * INDENT_PX }}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 py-1 text-left outline-none focus-visible:underline"
      >
        <span className="w-2 shrink-0 opacity-60" aria-hidden>
          {caret(open)}
        </span>
        {dot && (
          <span
            className="h-2 w-2 shrink-0 rounded-sm"
            style={{ background: dot }}
            aria-hidden
          />
        )}
        <span className="font-code truncate">{label}</span>
        {detail && (
          <span className="shrink-0 truncate text-[11px] opacity-60">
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
          className={`shrink-0 cursor-pointer text-[11px] ${
            focused
              ? "text-sky-light"
              : "opacity-0 group-focus-within:opacity-70 group-hover:opacity-70 hover:opacity-100"
          }`}
        >
          focus
        </button>
      )}
      {hasSource && (
        <button
          onClick={() => onSource(rowId, kind)}
          title="Read the code next to the city"
          className="shrink-0 cursor-pointer text-[11px] opacity-0 group-focus-within:opacity-70 group-hover:opacity-70 hover:opacity-100"
        >
          code
        </button>
      )}
      {spread && <DistrictStrip spread={spread} />}
      {count && (
        <span className="min-w-10 shrink-0 text-right text-[11px] tabular-nums opacity-60">
          {count}
        </span>
      )}
    </div>
  );
});
