import { ALLOWED_HOSTS } from "@/shared/constants";

export interface RepoRef {
  host: string;
  owner: string;
  repo: string;
}

interface Link {
  host: string | null;
  path: string[];
}

const GITHUB = "github.com";
export const DEFAULT_HOST = GITHUB;

const NESTED_HOST = "gitlab.com";
const PAGE_MARKER = "-";
const PARENT = "..";
const SCHEME = /^(https?:)?\/\//i;
const SSH = /^git@([^:/]+):/i;
const WWW = /^www\./;
const QUERY = /[?#].*$/;
const GIT_SUFFIX = /\.git$/i;
const NAME = /^[\w.-]+$/;

function hostName(segment: string): string {
  return segment.toLowerCase().replace(WWW, "");
}

function splitLink(value: string): Link {
  const explicit = SCHEME.test(value) || SSH.test(value);
  const plain = value
    .replace(SSH, "$1/")
    .replace(SCHEME, "")
    .replace(QUERY, "");
  const segments = plain.split("/").filter(Boolean);
  const host = hostName(segments[0] ?? "");
  if (explicit || ALLOWED_HOSTS.includes(host)) {
    return { host, path: segments.slice(1) };
  }
  return { host: null, path: segments };
}

function projectPath(host: string, path: string[]): string[] {
  if (host !== NESTED_HOST) return path.slice(0, 2);
  const pageStart = path.indexOf(PAGE_MARKER);
  if (pageStart === -1) return path;
  return path.slice(0, pageStart);
}

function isName(segment: string): boolean {
  return NAME.test(segment) && !segment.includes(PARENT) && segment !== ".";
}

function isRepoName(segment: string): boolean {
  return isName(segment) && !GIT_SUFFIX.test(segment);
}

function looksLikeOtherHost(link: Link, host: string, owner: string): boolean {
  if (!owner.includes(".")) return false;
  const pageLinkWithoutHost = link.host === null && link.path.length > 2;
  return host === GITHUB || pageLinkWithoutHost;
}

function unsupportedHost(): { error: string } {
  return { error: `Supported hosts: ${ALLOWED_HOSTS.join(", ")}` };
}

export function hasHost(raw: string): boolean {
  return splitLink(raw.trim()).host !== null;
}

export function readRepoInput(
  raw: string,
  fallbackHost = DEFAULT_HOST,
): RepoRef | { error: string } {
  const value = raw.trim();
  if (!value) return { error: "Paste a repository link or owner/name" };

  const link = splitLink(value);
  const host = link.host ?? fallbackHost;
  if (!ALLOWED_HOSTS.includes(host)) return unsupportedHost();

  const project = projectPath(host, link.path);
  const [owner = "", name = ""] = project;
  if (looksLikeOtherHost(link, host, owner)) return unsupportedHost();

  const repo = name.replace(GIT_SUFFIX, "");
  const valid =
    project.length === 2 &&
    !link.path.includes(PARENT) &&
    isName(owner) &&
    isRepoName(repo);
  if (!valid) return { error: `Expected ${host}/<owner>/<repo>` };
  return { host, owner, repo };
}

function sameRef(a: RepoRef, b: RepoRef): boolean {
  return a.host === b.host && a.owner === b.owner && a.repo === b.repo;
}

export function shortForm(ref: RepoRef): string | null {
  const short = `${ref.owner}/${ref.repo}`;
  const again = readRepoInput(short, ref.host);
  if ("error" in again || !sameRef(again, ref)) return null;
  return short;
}
