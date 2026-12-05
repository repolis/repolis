import type { BundleInfo, DistrictInfo, LinkInfo } from "../types";
import {
  linkTotals,
  linkWeight,
  plural,
  sideWeight,
  startingFrom,
  totalsSummary,
} from "./links";

export function districtPairKey(first: number, second: number): string {
  return first < second ? `${first}\n${second}` : `${second}\n${first}`;
}

function outgoing(links: LinkInfo[]): number {
  return links.reduce((n, l) => n + sideWeight(l.aToB), 0);
}

interface DistrictPair {
  lower: number;
  higher: number;
  links: LinkInfo[];
}

function linksByDistrictPair(
  links: Iterable<LinkInfo>,
  districtOf: Map<string, number>,
): Map<string, DistrictPair> {
  const pairs = new Map<string, DistrictPair>();
  for (const link of links) {
    const from = districtOf.get(link.a.id);
    const to = districtOf.get(link.b.id);
    if (from === undefined || to === undefined || from === to) continue;
    const key = districtPairKey(from, to);
    let pair = pairs.get(key);
    if (!pair) {
      pair = {
        lower: Math.min(from, to),
        higher: Math.max(from, to),
        links: [],
      };
      pairs.set(key, pair);
    }
    pair.links.push(from < to ? link : startingFrom(link, link.b.id));
  }
  return pairs;
}

function bundleOf(
  links: LinkInfo[],
  first: DistrictInfo,
  second: DistrictInfo,
): BundleInfo {
  const sorted = [...links].sort((x, y) => linkWeight(y) - linkWeight(x));
  const totals = sorted.map(linkTotals);
  return heavierDistrictFirst({
    a: first,
    b: second,
    links: sorted,
    callCount: totals.reduce((n, t) => n + t.calls, 0),
    fieldCount: totals.reduce((n, t) => n + t.fields, 0),
  });
}

export function buildBundles(
  links: Iterable<LinkInfo>,
  districtOf: Map<string, number>,
  districts: DistrictInfo[],
): Map<string, BundleInfo> {
  const bundles = new Map<string, BundleInfo>();
  for (const [key, pair] of linksByDistrictPair(links, districtOf)) {
    const lower = districts[pair.lower];
    const higher = districts[pair.higher];
    if (lower && higher) bundles.set(key, bundleOf(pair.links, lower, higher));
  }
  return bundles;
}

function heavierDistrictFirst(bundle: BundleInfo): BundleInfo {
  const flipped = bundle.links.map((l) => startingFrom(l, l.b.id));
  if (outgoing(flipped) <= outgoing(bundle.links)) return bundle;
  return { ...bundle, a: bundle.b, b: bundle.a, links: flipped };
}

export function bundleSummary(bundle: BundleInfo): string {
  const totals = { calls: bundle.callCount, fields: bundle.fieldCount };
  return [plural(bundle.links.length, "link"), ...totalsSummary(totals)].join(
    ", ",
  );
}

export function bundleArrow(bundle: BundleInfo): string {
  const oneWay = bundle.links.every((l) => !l.bToA);
  return oneWay ? "->" : "<->";
}

export function bundleTitle(bundle: BundleInfo): string {
  return `${bundle.a.name} ${bundleArrow(bundle)} ${bundle.b.name}`;
}
