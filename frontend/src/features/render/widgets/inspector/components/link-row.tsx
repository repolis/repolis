import type { LinkInfo } from "../../../types";
import { arrowOf, linkSummary, linkWeight } from "../../../utils/links";

interface Props {
  link: LinkInfo;
  onOpen: () => void;
}

export function LinkRow({ link, onOpen }: Props) {
  const arrow = arrowOf(link);
  return (
    <button
      onClick={onOpen}
      title={`${link.a.file} ${arrow} ${link.b.file}\n${linkSummary(link)}`}
      className="flex min-w-0 items-center gap-1.5 rounded bg-gray-800/60 px-1.5 py-0.5 text-left font-mono text-[10px] text-gray-200 hover:bg-gray-700"
    >
      <span className="truncate">{link.a.name}</span>
      <span className="shrink-0 text-gray-500">{arrow}</span>
      <span className="truncate">{link.b.name}</span>
      <span className="ml-auto shrink-0 text-gray-500">{linkWeight(link)}</span>
    </button>
  );
}
