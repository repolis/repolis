import type { BuildingInfo, SourceTarget } from "../../../types";
import { filesOf } from "../../../utils/spans";
import { plural } from "../../../utils/tree-labels";

interface Props {
  building: BuildingInfo;
  openFile: string;
  onOpen: (target: SourceTarget) => void;
}

export function BuildingFiles({ building, openFile, onOpen }: Props) {
  const parts = filesOf(building);
  const elsewhere = parts.filter((p) => p.file !== openFile);
  if (elsewhere.length === 0) return null;
  const where = elsewhere.length < parts.length ? "is also in" : "is in";

  function open(file: string) {
    const part = elsewhere.find((p) => p.file === file);
    if (part) onOpen({ file: part.file, line: part.firstLine });
  }

  return (
    <select
      value=""
      onChange={(e) => open(e.target.value)}
      className="max-w-72 min-w-0 rounded border border-gray-700 bg-gray-900 px-1 py-0.5 text-gray-200 outline-none"
      title="Open another file that holds this building's code"
    >
      <option value="" disabled>
        {building.name} {where} {plural(elsewhere.length, "file")}...
      </option>
      {elsewhere.map((p) => (
        <option key={p.file} value={p.file}>
          {p.file} ({plural(p.count, "definition")})
        </option>
      ))}
    </select>
  );
}
