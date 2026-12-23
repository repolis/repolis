import { Icon } from "../../../components/icon";

interface Props {
  place: string;
  owner: string | null;
  language: string | null;
  hostUrl: string | null;
}

export function StatusBar({ place, owner, language, hostUrl }: Props) {
  return (
    <footer className="bg-panel-side flex h-7 shrink-0 items-center gap-4 px-3 text-[11px] whitespace-nowrap text-white/70">
      <span className="tabular-nums">{place}</span>
      {owner && <span className="min-w-0 truncate">in {owner}</span>}
      <span className="ml-auto">{language}</span>
      {hostUrl && (
        <a
          href={hostUrl}
          target="_blank"
          rel="noreferrer"
          title="Open this file at this commit"
          className="focus-visible:outline-sun flex items-center gap-1 rounded hover:text-white focus-visible:outline-2"
        >
          {new URL(hostUrl).host}
          <Icon name="external" className="size-3" />
        </a>
      )}
    </footer>
  );
}
