import { Drawer } from "../../components/drawer";
import type { BuildingInfo, CitySummary, FilterState } from "../../types";
import { FilterControls } from "./components/filter-controls";
import { TopTable } from "./components/top-table";

interface Props {
  summary: CitySummary;
  buildings: BuildingInfo[];
  filter: FilterState;
  scope: string | null;
  onFilter: (filter: FilterState) => void;
  onPick: (id: string) => void;
}

export function ExplorePanel({
  summary,
  buildings,
  filter,
  scope,
  onFilter,
  onPick,
}: Props) {
  return (
    <Drawer title="Explore" note={`${buildings.length} shown`}>
      <FilterControls summary={summary} filter={filter} onFilter={onFilter} />
      <TopTable buildings={buildings} scope={scope} onPick={onPick} />
    </Drawer>
  );
}
