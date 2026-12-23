import { BuildingTags } from "../../../components/building-details/building-tags";
import { SourcePath } from "../../../components/source-path";
import type { BuildingInfo } from "../../../types";

interface Props {
  info: BuildingInfo;
  color: string;
  onFolder: (path: string) => void;
}

export function BuildingTitle({ info, color, onFolder }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="pr-8">
        <BuildingTags info={info} />
      </div>
      <h2 className="font-label text-xl leading-tight break-all">
        <i
          className="mr-2 inline-block size-3 rounded-[3px]"
          style={{ background: color }}
          aria-hidden
        />
        {info.name}
      </h2>
      {info.source_file && (
        <SourcePath file={info.source_file} onFolder={onFolder} />
      )}
    </div>
  );
}
