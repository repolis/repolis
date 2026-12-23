import { useParams } from "@tanstack/react-router";

import { stageNamed } from "./utils/load-stages";
import { splitCommit } from "./utils/permalink";
import { CityLoading } from "./widgets/city-loading/city-loading";

export function CityPending() {
  const { owner = "", repo = "" } = useParams({ strict: false });
  return (
    <CityLoading
      owner={owner}
      repo={splitCommit(repo).repo}
      stage={stageNamed("engine")}
      error={null}
      leaving={false}
    />
  );
}
