import type { BuildingInfo } from "../types";
import { filesOf, functionsOf } from "./spans";

export type DetailTab = "about" | "functions" | "fields" | "links" | "files";

export interface TabItem {
  id: DetailTab;
  label: string;
  count: number | null;
}

function counted(id: DetailTab, label: string, count: number): TabItem[] {
  return count > 0 ? [{ id, label, count }] : [];
}

export function detailTabs(b: BuildingInfo): TabItem[] {
  const files = filesOf(b).length;
  return [
    { id: "about", label: "About", count: null },
    ...counted("functions", "Functions", functionsOf(b.spans).length),
    ...counted("fields", "Fields", b.fields.length),
    ...counted("links", "Links", b.called_by.length + b.calls.length),
    ...counted("files", "Files", files > 1 ? files : 0),
  ];
}

export function tabFor(b: BuildingInfo, wanted: DetailTab): DetailTab {
  return detailTabs(b).some((t) => t.id === wanted) ? wanted : "about";
}
