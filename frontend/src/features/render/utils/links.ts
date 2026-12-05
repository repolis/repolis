import type { BuildingRef, CallPair, LinkInfo, LinkSide } from "../types";

export interface RawEdge {
  source: string;
  target: string;
  weight: number;
  kind: string;
  in_cycle: boolean;
  calls?: CallPair[] | null;
  fields?: string[] | null;
}

export function linkKey(a: string, b: string): string {
  return a < b ? `${a}\n${b}` : `${b}\n${a}`;
}

const emptySide = (): LinkSide => ({
  callCount: 0,
  calls: [],
  fieldCount: 0,
  fields: [],
  inCycle: false,
});

function addEdge(side: LinkSide, e: RawEdge) {
  side.inCycle ||= e.in_cycle;
  if (e.kind === "type") {
    side.fieldCount += e.weight;
    side.fields.push(...(e.fields ?? []));
  } else {
    side.callCount += e.weight;
    side.calls.push(...(e.calls ?? []));
  }
}

export function buildLinks(
  edges: RawEdge[],
  refs: Map<string, BuildingRef>,
): Map<string, LinkInfo> {
  const links = new Map<string, LinkInfo>();
  for (const e of edges) {
    const source = refs.get(e.source);
    const target = refs.get(e.target);
    if (!source || !target || source.id === target.id) continue;

    const key = linkKey(source.id, target.id);
    let link = links.get(key);
    if (!link) {
      const [a, b] =
        source.id < target.id ? [source, target] : [target, source];
      link = { a, b, aToB: null, bToA: null };
      links.set(key, link);
    }
    if (source.id === link.a.id) {
      link.aToB ??= emptySide();
      addEdge(link.aToB, e);
    } else {
      link.bToA ??= emptySide();
      addEdge(link.bToA, e);
    }
  }
  return links;
}

function flip(link: LinkInfo): LinkInfo {
  return { a: link.b, b: link.a, aToB: link.bToA, bToA: link.aToB };
}

export function startingFrom(link: LinkInfo, id: string): LinkInfo {
  return link.a.id === id ? link : flip(link);
}

export function sideWeight(side: LinkSide | null): number {
  return side ? side.callCount + side.fieldCount : 0;
}

export function linkWeight(link: LinkInfo): number {
  return sideWeight(link.aToB) + sideWeight(link.bToA);
}

export function heavierSideFirst(link: LinkInfo): LinkInfo {
  return sideWeight(link.bToA) > sideWeight(link.aToB) ? flip(link) : link;
}

export function unlistedCalls(side: LinkSide): number {
  return side.callCount - side.calls.reduce((n, c) => n + c.count, 0);
}

export function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

export interface LinkTotals {
  calls: number;
  fields: number;
}

export function linkTotals(link: LinkInfo): LinkTotals {
  const sides = [link.aToB, link.bToA];
  return {
    calls: sides.reduce((n, s) => n + (s?.callCount ?? 0), 0),
    fields: sides.reduce((n, s) => n + (s?.fieldCount ?? 0), 0),
  };
}

export function totalsSummary({ calls, fields }: LinkTotals): string[] {
  const parts = [];
  if (calls > 0) parts.push(plural(calls, "call"));
  if (fields > 0) parts.push(plural(fields, "field"));
  return parts;
}

export function linkSummary(link: LinkInfo): string {
  return totalsSummary(linkTotals(link)).join(", ");
}

export function arrowOf(link: LinkInfo): string {
  if (link.aToB && link.bToA) return "<->";
  if (link.aToB) return "->";
  return "<-";
}

export function linkTitle(link: LinkInfo): string {
  return `${link.a.name} ${arrowOf(link)} ${link.b.name}`;
}
