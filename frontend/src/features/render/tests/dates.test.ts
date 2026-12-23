import { describe, expect, it } from "vitest";

import { cityDate, formatAge } from "../utils/dates";

describe("formatAge", () => {
  it("counts days for the first two months", () => {
    expect(formatAge({ age_days: 12, commit_churn: 4 })).toBe("12d ago");
  });

  it("switches to months after that", () => {
    expect(formatAge({ age_days: 90, commit_churn: 4 })).toBe("3mo ago");
  });

  it("says today for a file touched today", () => {
    expect(formatAge({ age_days: 0, commit_churn: 4 })).toBe("today");
  });

  it("says unknown when there is no history", () => {
    expect(formatAge({ age_days: 0, commit_churn: 0 })).toBe("unknown");
  });
});

describe("cityDate", () => {
  const summary = {
    first_commit: "2000-01-01T00:00:00Z",
    last_commit: "2026-11-27T10:00:00Z",
  };

  it("shows the last commit for today", () => {
    expect(cityDate(summary, null)).toBe("Nov 27, 2026");
  });

  it("counts days from the first commit", () => {
    expect(cityDate(summary, 31)).toBe("Feb 1, 2000");
  });

  it("falls back to the day number without history dates", () => {
    expect(cityDate({ first_commit: "", last_commit: "" }, 5)).toBe("day 5");
  });
});
