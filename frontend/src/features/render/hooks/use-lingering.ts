import { useEffect, useState } from "react";

export const EXIT_MS = 160;

interface Lingering<T> {
  value: T | null;
  leaving: boolean;
}

export function useLingering<T>(value: T | null, ms = EXIT_MS): Lingering<T> {
  const [kept, setKept] = useState(value);
  if (value !== null && value !== kept) setKept(value);

  useEffect(() => {
    if (value !== null) return;
    const timer = setTimeout(() => setKept(null), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);

  return { value: value ?? kept, leaving: value === null && kept !== null };
}
