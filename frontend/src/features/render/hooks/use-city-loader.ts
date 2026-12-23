import { useEffect, useEffectEvent, useRef, useState } from "react";

import { claimPage } from "@/shared/city-page";
import init from "@/wasm/engine";

import type { RawCity } from "../utils/city";
import { stageNamed, type LoadStage } from "../utils/load-stages";

interface StreamMessage {
  type: "stage" | "city" | "error" | "done";
  stage?: LoadStage;
  city?: RawCity;
  error?: string;
}

function isEngineAlreadyRunning(error: unknown): boolean {
  const message = error instanceof Error ? error.message : "";
  return (
    message.includes("Using exceptions for control flow") ||
    message.includes("already initialized")
  );
}

let engine: Promise<boolean> | null = null;

function startEngine(): Promise<boolean> {
  engine ??= init().then(() => true, isEngineAlreadyRunning);
  return engine;
}

export function useCityLoader(
  repoUrl: string,
  pinned: string | null,
  onCity: (raw: RawCity) => void,
) {
  const [running, setRunning] = useState<string | null>("");
  const [commit, setCommit] = useState(pinned);
  const [stage, setStage] = useState(stageNamed("engine"));
  const [error, setError] = useState<string | null>(null);
  const source = useRef<EventSource | null>(null);

  const fail = (message: string) => {
    setError(message);
    setRunning(null);
    source.current?.close();
  };

  async function show(raw: RawCity) {
    if (await startEngine()) onCity(raw);
  }

  async function load(refresh: string) {
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ repo_url: repoUrl, commit, refresh }),
      });
      const data = await res.json();
      if (!res.ok) return fail(data.error ?? "Analysis failed");
      if (data.commit) setCommit(data.commit);

      if (data.cityData) {
        await show(data.cityData);
        return setRunning(null);
      }
      if (!data.job_id) return fail("Server did not start an analysis");

      setStage(stageNamed("cloning"));
      // The deterministic draft arrives over SSE in seconds; the LLM pass replaces it later.
      const src = new EventSource(`/api/jobs/${data.job_id}/events`, {
        withCredentials: true,
      });
      source.current = src;
      src.onerror = () => fail("Lost the connection to the server");
      src.onmessage = (ev) => {
        const msg: StreamMessage = JSON.parse(ev.data);
        if (msg.type === "stage" && msg.stage) {
          setStage(msg.stage);
        } else if (msg.type === "city" && msg.city) {
          void show(msg.city);
          setStage(stageNamed("refining"));
        } else if (msg.type === "error") {
          fail(msg.error ?? "Analysis failed");
        } else if (msg.type === "done") {
          setRunning(null);
          src.close();
        }
      };
    } catch {
      fail("Could not reach the server");
    }
  }

  async function regenerate(refresh: string) {
    source.current?.close();
    setRunning(refresh);
    setError(null);
    setStage(stageNamed("server"));
    await load(refresh);
  }

  const start = useEffectEvent(() => void load(""));
  const engineAnswered = useEffectEvent((works: boolean) => {
    if (!works)
      return fail(
        "The 3D engine failed to start. Your browser may not support WebGPU.",
      );
    setStage((now) => (now.name === "engine" ? stageNamed("server") : now));
  });

  useEffect(() => {
    async function openCity() {
      start();
      engineAnswered(await startEngine());
    }
    claimPage(window.location.pathname);
    void openCity();
    return () => source.current?.close();
  }, [repoUrl]);

  return {
    busy: running !== null,
    running,
    stage,
    error,
    commit,
    regenerate,
    dismissError: () => setError(null),
  };
}
