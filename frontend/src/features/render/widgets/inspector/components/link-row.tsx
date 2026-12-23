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
      className="bg-paper/10 hover:bg-paper/20 font-code flex min-w-0 items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-[11px] text-white"
    >
      <span className="truncate">{link.a.name}</span>
      <span className="shrink-0 text-white/55">{arrow}</span>
      <span className="truncate">{link.b.name}</span>
      <span className="ml-auto shrink-0 text-white/55">{linkWeight(link)}</span>
    </button>
  );
}
