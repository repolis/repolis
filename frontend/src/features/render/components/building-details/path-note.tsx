import type { PathInfo } from "../../types";
import { plural } from "../../utils/tree-labels";

export interface PathStart {
  name: string;
  isHere: boolean;
  path: PathInfo | null;
}

function noteFor({ name, isHere, path }: PathStart): string {
  if (isHere) return "A path starts here. Now pick where it should end.";
  if (!path) return `A path starts at ${name}.`;
  if (path.hops.length === 0) return `${name} does not reach this building.`;
  return `${plural(path.hops.length - 1, "hop")}: ${path.hops.join(" -> ")}`;
}

interface Props {
  start: PathStart;
  onCancel: () => void;
}

export function PathNote({ start, onCancel }: Props) {
  return (
    <p className="flex items-baseline justify-between gap-3">
      <span className="min-w-0 break-words">{noteFor(start)}</span>
      <button
        onClick={onCancel}
        className="focus-visible:outline-sun shrink-0 cursor-pointer rounded underline decoration-white/40 underline-offset-3 hover:decoration-white focus-visible:outline-2"
      >
        Cancel
      </button>
    </p>
  );
}
