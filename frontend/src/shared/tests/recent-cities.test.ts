import { afterEach, describe, expect, it, vi } from "vitest";

import {
  loadRecent,
  parseRecent,
  rememberCity,
  withCity,
  type RecentCity,
} from "../recent-cities";

const city = (repo: string): RecentCity => ({
  host: "github.com",
  owner: "sqlite",
  repo,
});

describe("withCity", () => {
  it("puts the newest city first", () => {
    const list = withCity([city("a")], city("b"));
    expect(list.map((c) => c.repo)).toEqual(["b", "a"]);
  });

  it("keeps one entry per repository", () => {
    const list = withCity([city("a"), city("b")], city("a"));
    expect(list).toEqual([city("a"), city("b")]);
  });

  it("forgets the oldest past six", () => {
    const old = [1, 2, 3, 4, 5, 6].map((n) => city(`r${n}`));
    expect(withCity(old, city("new"))).toHaveLength(6);
  });
});

describe("parseRecent", () => {
  it("reads a stored list", () => {
    expect(parseRecent(JSON.stringify([city("a")]))).toEqual([city("a")]);
  });

  it("ignores broken or foreign data", () => {
    expect(parseRecent("{")).toEqual([]);
    expect(parseRecent(JSON.stringify({ repo: "a" }))).toEqual([]);
    expect(parseRecent(JSON.stringify([{ repo: 1 }]))).toEqual([]);
    expect(parseRecent(null)).toEqual([]);
  });
});

describe("with storage blocked by the browser", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("has no recent cities and does not fail", () => {
    vi.stubGlobal("window", {
      get localStorage() {
        throw new Error("Access is denied");
      },
    });
    expect(loadRecent()).toEqual([]);
    expect(() => rememberCity(city("a"))).not.toThrow();
  });
});
