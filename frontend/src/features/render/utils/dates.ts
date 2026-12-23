import type { BuildingInfo, CitySummary } from "../types";

const DAY_MS = 86_400_000;
const DAYS_SHOWN_AS_DAYS = 60;
const DAYS_PER_MONTH = 30;

export function formatAge(
  building: Pick<BuildingInfo, "age_days" | "commit_churn">,
): string {
  const days = building.age_days;
  if (building.commit_churn === 0) return "unknown";
  if (days <= 0) return "today";
  if (days < DAYS_SHOWN_AS_DAYS) return `${days}d ago`;
  return `${Math.round(days / DAYS_PER_MONTH)}mo ago`;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function parsed(iso: string): Date | null {
  const time = Date.parse(iso);
  return Number.isNaN(time) ? null : new Date(time);
}

export function cityDate(
  summary: Pick<CitySummary, "first_commit" | "last_commit">,
  day: number | null,
): string {
  if (day === null) {
    const last = parsed(summary.last_commit);
    return last ? formatDate(last) : "today";
  }
  const first = parsed(summary.first_commit);
  if (!first) return `day ${day}`;
  return formatDate(new Date(first.getTime() + day * DAY_MS));
}
