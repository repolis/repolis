import { GithubIcon } from "@/shared/ui/icons/github-icon";

import { DEFAULT_HOST } from "../utils/repo-input";

interface Props {
  host: string;
  collapsed: boolean;
}

function collapseOf(collapsed: boolean): string {
  if (collapsed) return "-mr-2.5 grid-cols-[0fr] opacity-0";
  return "grid-cols-[1fr]";
}

export function HostChip({ host, collapsed }: Props) {
  return (
    <span
      aria-hidden
      className={`ease-snappy grid shrink-0 duration-300 motion-safe:transition-[grid-template-columns,opacity,margin] ${collapseOf(collapsed)}`}
    >
      <span className="min-w-0 overflow-hidden">
        <span
          key={host}
          className="bg-chip font-code text-ink-muted motion-safe:animate-pop flex items-center gap-1.5 rounded-lg px-3.5 py-2.5 text-sm font-medium whitespace-nowrap sm:text-base"
        >
          {host === DEFAULT_HOST && <GithubIcon className="size-4.5" />}
          {host} /
        </span>
      </span>
    </span>
  );
}
