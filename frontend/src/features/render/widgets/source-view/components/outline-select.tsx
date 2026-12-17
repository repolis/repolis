import type { OutlineEntry } from "../../../utils/source-lines";

interface Props {
  entries: OutlineEntry[];
  onLine: (line: number) => void;
}

export function OutlineSelect({ entries, onLine }: Props) {
  return (
    <select
      value=""
      onChange={(e) => onLine(Number(e.target.value))}
      className="max-w-56 min-w-0 rounded border border-gray-700 bg-gray-900 px-1 py-0.5 text-gray-200 outline-none"
      title="Jump to a type or function in this file"
    >
      <option value="" disabled>
        Jump to...
      </option>
      {entries.map((e) => (
        <option key={`${e.line}:${e.label}`} value={e.line}>
          {e.label} ({e.line})
        </option>
      ))}
    </select>
  );
}
