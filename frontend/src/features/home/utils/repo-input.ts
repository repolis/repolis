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

export const DEFAULT_HOST = "github.com";

const NESTED_HOST = "gitlab.com";
const PAGE_MARKER = "-";
const SCHEME = /^https?:\/\//i;
const SSH = /^git@([^:/]+):/i;
const WWW = /^www\./;
const QUERY = /[?#].*$/;
const GIT_SUFFIX = /\.git$/i;
const NAME = /^[\w.-]+$/;

function splitLink(value: string): Link {
  const plain = value
    .replace(SSH, "$1/")
    .replace(SCHEME, "")
    .replace(QUERY, "");
  const segments = plain.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  if (!first.includes(".")) return { host: null, path: segments };
  return {
    host: first.toLowerCase().replace(WWW, ""),
    path: segments.slice(1),
  };
}

function projectPath(host: string, path: string[]): string[] {
  if (host !== NESTED_HOST) return path.slice(0, 2);
  const pageStart = path.indexOf(PAGE_MARKER);
  if (pageStart === -1) return path;
  return path.slice(0, pageStart);
}

function isName(segment: string): boolean {
  return NAME.test(segment) && !segment.includes("..") && segment !== ".";
}

export function hasHost(raw: string): boolean {
  const value = raw.trim();
  return SCHEME.test(value) || splitLink(value).host !== null;
}

export function readRepoInput(
  raw: string,
  fallbackHost = DEFAULT_HOST,
): RepoRef | { error: string } {
  const value = raw.trim();
  if (!value) return { error: "Paste a repository link or owner/name" };

  const link = splitLink(value);
  const host = link.host ?? fallbackHost;
  if (!ALLOWED_HOSTS.includes(host)) {
    return { error: `Supported hosts: ${ALLOWED_HOSTS.join(", ")}` };
  }

  const project = projectPath(host, link.path);
  const [owner = "", name = ""] = project;
  const repo = name.replace(GIT_SUFFIX, "");
  if (project.length !== 2 || !isName(owner) || !isName(repo)) {
    return { error: `Expected ${host}/<owner>/<repo>` };
  }
  return { host, owner, repo };
}
