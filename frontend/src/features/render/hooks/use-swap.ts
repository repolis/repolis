import { useEffect, useState } from "react";

import { EXIT_MS } from "./use-lingering";

export function useSwap<T>(
  value: T | null,
  ms = EXIT_MS,
): { value: T | null; leaving: boolean } {
  const [kept, setKept] = useState(value);
  if (kept === null && value !== null) setKept(value);
  const changing = kept !== null && value !== kept;

  useEffect(() => {
    if (!changing) return;
    const timer = setTimeout(() => setKept(value), ms);
    return () => clearTimeout(timer);
  }, [changing, value, ms]);

  return { value: kept ?? value, leaving: changing };
}
