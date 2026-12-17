function encodePath(file: string): string {
  return file.split("/").map(encodeURIComponent).join("/");
}

function lineAnchor(host: string, line: number): string {
  if (host === "bitbucket.org") return `#lines-${line}`;
  return `#L${line}`;
}

function blobPath(host: string, commit: string): string {
  if (host === "gitlab.com") return `-/blob/${commit}`;
  if (host === "codeberg.org") return `src/commit/${commit}`;
  if (host === "bitbucket.org") return `src/${commit}`;
  return `blob/${commit}`;
}

export function fileUrlAt(
  repoUrl: string,
  commit: string,
  file: string,
  line: number | null,
): string {
  const host = new URL(repoUrl).host;
  const url = `${repoUrl}/${blobPath(host, commit)}/${encodePath(file)}`;
  return line === null ? url : url + lineAnchor(host, line);
}
