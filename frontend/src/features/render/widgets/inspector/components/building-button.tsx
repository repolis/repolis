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
      className="bg-paper/10 hover:bg-paper/20 max-w-full rounded px-1.5 py-0.5 break-all"
    >
      {building.name}
    </button>
  );
}
