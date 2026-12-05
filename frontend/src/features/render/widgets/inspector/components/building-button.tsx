import type { BuildingRef } from "../../../types";

interface Props {
  building: BuildingRef;
  onPick: (id: string) => void;
}

export function BuildingButton({ building, onPick }: Props) {
  return (
    <button
      onClick={() => onPick(building.id)}
      title={`${building.file}\nClick to fly there`}
      className="max-w-full rounded bg-gray-800 px-1.5 py-0.5 break-all hover:bg-gray-700"
    >
      {building.name}
    </button>
  );
}
