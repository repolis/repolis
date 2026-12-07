import { ALLOWED_HOSTS } from "@/shared/constants";

import { parseRepoUrl, type RepoRef } from "./repo-url";

const DEFAULT_HOST = "github.com";
const SCHEME = /^https?:\/\//i;
const WWW = /^www\./i;

function firstSegment(value: string): string {
  return value.replace(SCHEME, "").replace(WWW, "").split("/")[0].toLowerCase();
}

export function hostOf(raw: string): string {
  const host = firstSegment(raw.trim());
  return ALLOWED_HOSTS.includes(host) ? host : DEFAULT_HOST;
}

export function readRepoInput(raw: string): RepoRef | { error: string } {
  const value = raw.trim();
  if (!value) return { error: "Paste a repository link or owner/name" };
  if (SCHEME.test(value)) return parseRepoUrl(value);
  if (firstSegment(value).includes("."))
    return parseRepoUrl(`https://${value}`);
  return parseRepoUrl(`https://${DEFAULT_HOST}/${value}`);
}
