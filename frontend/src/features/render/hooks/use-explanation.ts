import { useState } from "react";

export interface Explanation {
  text: string | null;
  error: string | null;
  loading: boolean;
}

type Answers = Record<string, Explanation>;

const EMPTY: Explanation = { text: null, error: null, loading: false };

async function requestExplanation(
  repoUrl: string,
  commit: string | null,
  buildingId: string,
): Promise<Explanation> {
  try {
    const res = await fetch("/api/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        repo_url: repoUrl,
        commit,
        building_id: buildingId,
      }),
    });
    const data = await res.json();
    if (data.explanation) return { ...EMPTY, text: data.explanation };
    return {
      ...EMPTY,
      error: data.error ?? "Could not generate an explanation",
    };
  } catch {
    return { ...EMPTY, error: "Could not reach the server" };
  }
}

function withoutErrors(answers: Answers): Answers {
  return Object.fromEntries(
    Object.entries(answers).filter(([, answer]) => !answer.error),
  );
}

export function useExplanation(
  repoUrl: string,
  commit: string | null,
  buildingId: string | null,
): Explanation & { toggle: () => void } {
  const [answers, setAnswers] = useState<Answers>({});
  const [shownFor, setShownFor] = useState(buildingId);
  if (shownFor !== buildingId) {
    setShownFor(buildingId);
    setAnswers(withoutErrors);
  }
  const current = (buildingId && answers[buildingId]) || EMPTY;

  async function toggle() {
    if (!buildingId || current.loading) return;
    const keep = (answer: Explanation) =>
      setAnswers((before) => ({ ...before, [buildingId]: answer }));
    if (current.text) {
      keep(EMPTY);
      return;
    }
    keep({ ...EMPTY, loading: true });
    keep(await requestExplanation(repoUrl, commit, buildingId));
  }

  return { ...current, toggle: () => void toggle() };
}
