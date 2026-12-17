import { useEffect, useState } from "react";

import type { SourceFile } from "../types";

export type SourceState =
  | { status: "loading" }
  | { status: "ready"; file: SourceFile }
  | { status: "error"; message: string; gone: boolean };

interface Loaded {
  key: string;
  state: SourceState;
}

const GONE = 410;
const LOADING: SourceState = { status: "loading" };

async function fetchSource(
  repoUrl: string,
  commit: string,
  file: string,
  signal: AbortSignal,
): Promise<SourceState> {
  const query = new URLSearchParams({ repo: repoUrl, commit, path: file });
  const res = await fetch(`/api/source?${query}`, { signal });
  const data = await res.json();
  if (res.ok) return { status: "ready", file: data as SourceFile };
  if (res.status === GONE)
    return {
      status: "error",
      message: "The source of this commit is no longer kept on the server.",
      gone: true,
    };
  return {
    status: "error",
    message: data.error ?? "Could not load the file",
    gone: false,
  };
}

export function useSourceFile(
  repoUrl: string,
  commit: string | null,
  file: string,
  reload: number,
): SourceState {
  const key = commit ? `${commit}|${file}|${reload}` : null;
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!key || !commit) return;
    const controller = new AbortController();
    fetchSource(repoUrl, commit, file, controller.signal)
      .then((state) => setLoaded({ key, state }))
      .catch(() => {
        if (controller.signal.aborted) return;
        setLoaded({
          key,
          state: {
            status: "error",
            message: "Could not reach the server",
            gone: false,
          },
        });
      });
    return () => controller.abort();
  }, [key, repoUrl, commit, file]);

  if (!key || loaded?.key !== key) return LOADING;
  return loaded.state;
}
