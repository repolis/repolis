import { describe, expect, it } from "vitest";

import type { BuildingRef } from "../types";
import {
  buildLinks,
  heavierSideFirst,
  linkKey,
  linkSummary,
  linkTitle,
  linkWeight,
  startingFrom,
  unlistedCalls,
  type RawEdge,
} from "../utils/links";

const ref = (id: string): BuildingRef => ({
  id,
  name: id.split("::")[1],
  file: id.split("::")[0],
});
const refs = new Map(
  ["lexer.c::Lexer", "parser.c::Parser"].map((id) => [id, ref(id)]),
);

const edge = (patch: Partial<RawEdge>): RawEdge => ({
  source: "parser.c::Parser",
  target: "lexer.c::Lexer",
  weight: 1,
  kind: "call",
  in_cycle: false,
  ...patch,
});

describe("links", () => {
  const links = buildLinks(
    [
      edge({
        weight: 5,
        calls: [
          { from: "parse", to: "next", count: 3 },
          { from: "peek", to: "next", count: 1 },
        ],
      }),
      edge({ kind: "type", fields: ["*Lexer"] }),
      edge({
        source: "lexer.c::Lexer",
        target: "parser.c::Parser",
        calls: [{ from: "error", to: "report", count: 1 }],
      }),
    ],
    refs,
  );
  const link = links.get(linkKey("parser.c::Parser", "lexer.c::Lexer"))!;

  it("merges both directions and both kinds into one link", () => {
    expect(links.size).toBe(1);
    const parser = startingFrom(link, "parser.c::Parser");
    expect(parser.aToB).toMatchObject({
      callCount: 5,
      fieldCount: 1,
      fields: ["*Lexer"],
    });
    expect(parser.bToA?.calls).toEqual([
      { from: "error", to: "report", count: 1 },
    ]);
  });

  it("puts the building that does most of the using first", () => {
    expect(heavierSideFirst(link).a.name).toBe("Parser");
    expect(linkTitle(heavierSideFirst(link))).toBe("Parser <-> Lexer");
  });

  it("counts calls the backend did not list", () => {
    const parser = startingFrom(link, "parser.c::Parser");
    expect(unlistedCalls(parser.aToB!)).toBe(1);
  });

  it("summarises calls and fields with plurals", () => {
    expect(linkSummary(link)).toBe("6 calls, 1 field");
    expect(linkWeight(link)).toBe(7);
  });

  it("points the arrow at the side being used", () => {
    const oneWay = { ...link, bToA: null };
    expect(linkTitle(oneWay)).toBe("Lexer -> Parser");
    expect(linkTitle(startingFrom(oneWay, "parser.c::Parser"))).toBe(
      "Parser <- Lexer",
    );
  });
});
