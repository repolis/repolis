import { useEffect } from "react";

import { claimPage } from "@/shared/city-page";

import { pinnedPath } from "../utils/permalink";

export function usePinnedUrl(
  host: string,
  owner: string,
  repo: string,
  commit: string | null,
) {
  useEffect(() => {
    if (!commit) return;
    const path = pinnedPath(host, owner, repo, commit);
    if (path === window.location.pathname) return;
    claimPage(path);
    const rest = window.location.search + window.location.hash;
    window.history.replaceState(null, "", path + rest);
  }, [host, owner, repo, commit]);
}
