import type { BuildingInfo, SourceTarget } from "../../types";
import type { DetailTab } from "../../utils/detail-tabs";
import type { Ranks } from "../../utils/ranks";
import { AboutView } from "./about-view";
import { FieldList } from "./field-list";
import { FileList } from "./file-list";
import { FunctionList } from "./function-list";
import { LinkLists } from "./link-lists";

interface Props {
  tab: DetailTab;
  info: BuildingInfo;
  ranks: Ranks;
  openFile: string | null;
  onOpen: (target: SourceTarget) => void;
  onPick: (id: string) => void;
  onLink: (fromId: string, toId: string) => void;
}

export function DetailView({
  tab,
  info,
  ranks,
  openFile,
  onOpen,
  onPick,
  onLink,
}: Props) {
  switch (tab) {
    case "functions":
      return <FunctionList info={info} onOpen={onOpen} />;
    case "fields":
      return <FieldList fields={info.fields} />;
    case "links":
      return (
        <LinkLists
          info={info}
          onPick={onPick}
          onLink={(other) => onLink(info.id, other)}
        />
      );
    case "files":
      return <FileList info={info} openFile={openFile} onOpen={onOpen} />;
    default:
      return <AboutView info={info} ranks={ranks} />;
  }
}
