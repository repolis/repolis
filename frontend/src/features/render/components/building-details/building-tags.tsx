import type { BuildingInfo } from "../../types";
import { SMELL_LABELS } from "../../utils/colors";
import { Tag } from "./tag";

interface Props {
  info: BuildingInfo;
}

export function BuildingTags({ info }: Props) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <Tag label={info.kind === "module" ? "file" : "type"} />
      {info.language && <Tag label={info.language} />}
      {info.hub && (
        <Tag
          label="hub"
          tone="strong"
          hint="Among the most depended on in this repository"
        />
      )}
      {info.cycle_id > 0 && (
        <Tag
          label={`cycle ${info.cycle_id}`}
          tone="cycle"
          hint="Part of a dependency cycle that crosses module boundaries"
        />
      )}
      {info.smell && <Tag label={SMELL_LABELS[info.smell]} />}
      {info.assoc_source === "llm" && (
        <Tag
          label="inferred"
          tone="model"
          hint="Some functions were attributed by the language model, then checked against the AST"
        />
      )}
    </div>
  );
}
