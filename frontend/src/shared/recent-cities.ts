const STORAGE_KEY = "repolis:recent-cities";
const KEPT = 6;

export interface RecentCity {
  host: string;
  owner: string;
  repo: string;
}

function sameRepo(a: RecentCity, b: RecentCity): boolean {
  return a.host === b.host && a.owner === b.owner && a.repo === b.repo;
}

export function withCity(list: RecentCity[], city: RecentCity): RecentCity[] {
  return [city, ...list.filter((c) => !sameRepo(c, city))].slice(0, KEPT);
}

function isRecentCity(value: unknown): value is RecentCity {
  if (typeof value !== "object" || value === null) return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.host === "string" &&
    typeof c.owner === "string" &&
    typeof c.repo === "string"
  );
}

export function parseRecent(stored: string | null): RecentCity[] {
  if (!stored) return [];
  try {
    const value: unknown = JSON.parse(stored);
    return Array.isArray(value) ? value.filter(isRecentCity) : [];
  } catch {
    return [];
  }
}

function allowedStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadRecent(): RecentCity[] {
  return parseRecent(allowedStorage()?.getItem(STORAGE_KEY) ?? null);
}

export function rememberCity(city: RecentCity) {
  const next = withCity(loadRecent(), city);
  allowedStorage()?.setItem(STORAGE_KEY, JSON.stringify(next));
}
