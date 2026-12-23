import type { StatusLine } from "../../../utils/status-line";

interface Props {
  line: StatusLine;
  busy: boolean;
  share: number | null;
}

export function StatusMessage({ line, busy, share }: Props) {
  return (
    <div
      role="status"
      className="font-label tracking-label bg-shade/75 rounded-tile pointer-events-none max-w-full px-4 py-2 text-center leading-snug text-white uppercase"
    >
      <div
        key={`${line.small}\n${line.big}`}
        className="motion-safe:animate-appear"
      >
        <div className="text-sm opacity-85">{line.small}</div>
        <div className="line-clamp-2 text-[15px] break-words">{line.big}</div>
      </div>
      {busy && (
        <div className="bg-paper/25 mx-auto mt-2 mb-1 h-1 w-72 max-w-full overflow-clip rounded-full">
          {share === null ? (
            <div className="via-paper motion-safe:animate-sweep h-full bg-linear-to-r from-transparent to-transparent" />
          ) : (
            <div
              className="bg-paper ease-snappy h-full origin-left transition-[scale] duration-500"
              style={{ scale: `${share} 1` }}
            />
          )}
        </div>
      )}
    </div>
  );
}
