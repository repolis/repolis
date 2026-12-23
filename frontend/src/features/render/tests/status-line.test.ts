import { describe, expect, it } from "vitest";

import type { CitySummary } from "../types";
import { EMPTY_FILTER } from "../utils/filter";
import {
  filteredBy,
  historyAt,
  statusLine,
  type StatusInput,
} from "../utils/status-line";
import { widget } from "./fixtures";

const idle: StatusInput = {
  loading: null,
  error: null,
  anchorName: null,
  path: null,
  cycleSize: null,
  history: null,
  filtered: null,
  selection: { type: "None" },
  cycles: 3,
};

const path = {
  from_id: "a",
  from_name: "Pager",
  to_id: "b",
  to_name: "Btree",
  hops: ["Pager", "Cache", "Btree"],
};

describe("statusLine", () => {
  it("invites a first click at rest", () => {
    expect(statusLine(idle)).toEqual({
      small: "3 cycles found",
      big: "Click a building to see what depends on it",
    });
  });

  it("shows the loading stage before anything else", () => {
    const line = statusLine({ ...idle, loading: "Parsing source", path });
    expect(line.big).toBe("Parsing source");
  });

  it("says why an update failed, even with a building selected", () => {
    const error = "Could not reach the server";
    const selection = { type: "Building" as const, data: widget };
    expect(statusLine({ ...idle, error, selection }).big).toBe(error);
    expect(statusLine({ ...idle, error, path }).big).toBe(error);
  });

  it("says that filters are on when nothing else is happening", () => {
    const filtered = { filters: 2, matching: 36, total: 1142 };
    expect(statusLine({ ...idle, filtered })).toEqual({
      small: "2 filters on",
      big: "36 of 1142 buildings match",
    });
  });

  it("asks for the second building while a path is started", () => {
    expect(statusLine({ ...idle, anchorName: "Pager" })).toEqual({
      small: "Path from Pager",
      big: "Pick the second building",
    });
  });

  it("spells out a traced path", () => {
    expect(statusLine({ ...idle, path })).toEqual({
      small: "2 hops",
      big: "Pager -> Cache -> Btree",
    });
  });

  it("says when there is no path", () => {
    const line = statusLine({ ...idle, path: { ...path, hops: [] } });
    expect(line.small).toBe("No dependency path");
  });

  it("describes the selected building", () => {
    const line = statusLine({
      ...idle,
      selection: { type: "Building", data: widget },
    });
    expect(line).toEqual({
      small: "Core",
      big: "3 parts of the code depend on it",
    });
  });

  it("reads well for one dependent and for none", () => {
    const bigFor = (fan_in: number) =>
      statusLine({
        ...idle,
        selection: { type: "Building", data: { ...widget, fan_in } },
      }).big;
    expect(bigFor(1)).toBe("1 part of the code depends on it");
    expect(bigFor(0)).toBe("Nothing else in the code depends on it");
  });

  it("tells how much of the city stood on a past day", () => {
    const line = statusLine({
      ...idle,
      history: { date: "Aug 24, 2014", standing: 656, total: 1132 },
    });
    expect(line.big).toBe("656 of 1132 buildings stood here then");
  });
});

describe("historyAt", () => {
  const summary = {
    first_commit: "2020-01-01T00:00:00Z",
    last_commit: "2020-03-01T00:00:00Z",
  } as CitySummary;
  const buildings = [
    { ...widget, born_day: 0 },
    { ...widget, born_day: 40 },
  ];

  it("counts the buildings that stood on the chosen day", () => {
    expect(historyAt(summary, buildings, 31)).toEqual({
      date: "Feb 1, 2020",
      standing: 1,
      total: 2,
    });
  });

  it("is empty for today", () => {
    expect(historyAt(summary, buildings, null)).toBeNull();
  });
});

describe("filteredBy", () => {
  const buildings = [widget, { ...widget, language: "Rust" }];

  it("counts the buildings that match", () => {
    const filter = { ...EMPTY_FILTER, language: "C" };
    expect(filteredBy(filter, buildings)).toEqual({
      filters: 1,
      matching: 1,
      total: 2,
    });
  });

  it("is empty without filters", () => {
    expect(filteredBy(EMPTY_FILTER, buildings)).toBeNull();
  });
});
