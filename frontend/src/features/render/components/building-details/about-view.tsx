import type { BuildingInfo } from "../../types";
import { formatAge } from "../../utils/dates";
import { filledSegments, shareBelow, type Ranks } from "../../utils/ranks";
import { plural } from "../../utils/tree-labels";
import { Fact } from "../fact";
import { Meter } from "./meter";

interface Props {
  info: BuildingInfo;
  ranks: Ranks;
}

export function AboutView({ info, ranks }: Props) {
  return (
    <div className="@container">
      <div className="flex flex-col gap-4">
        <div className="grid gap-x-8 gap-y-3.5 @lg:grid-cols-2">
          <Meter
            icon="fanin"
            label="Used by"
            note={plural(info.fan_in, "place")}
            filled={filledSegments(shareBelow(ranks.fanIn, info.fan_in))}
            hint="How much of the city depends on it, against the rest of this repository"
          />
          <Meter
            icon="uses"
            label="Uses"
            note={plural(info.fan_out, "place")}
            filled={filledSegments(shareBelow(ranks.fanOut, info.fan_out))}
            hint="How much it needs from the rest of the city"
          />
          <Meter
            icon="complexity"
            label="Complexity"
            note={
              info.max_complexity > 0 ? `max ${info.max_complexity}` : "none"
            }
            filled={filledSegments(
              shareBelow(ranks.complexity, info.max_complexity),
            )}
            hint="Worst cyclomatic complexity of its functions"
          />
          <Meter
            icon="churn"
            label="Churn"
            note={`${info.commit_churn} commits`}
            filled={filledSegments(info.churn_rank)}
            hint="How often it is edited, against the rest of this repository"
          />
          <Meter
            icon="balance"
            label="Instability"
            note={info.instability.toFixed(2)}
            filled={filledSegments(
              shareBelow(ranks.instability, info.instability),
            )}
            hint="Martin's instability, against the rest of this repository: 0 is depended upon, 1 depends on others"
          />
        </div>
        <dl className="border-paper/15 grid gap-x-8 gap-y-1.5 border-t pt-3 @lg:grid-cols-2">
          <Fact label="District" value={info.district_name} />
          <Fact
            label="Lines"
            value={info.lines_of_code.toLocaleString("en-US")}
          />
          <Fact label="Last edit" value={formatAge(info)} />
          <Fact label="Total complexity" value={String(info.sum_complexity)} />
          <Fact label="Main author" value={info.primary_author || "unknown"} />
        </dl>
      </div>
    </div>
  );
}
