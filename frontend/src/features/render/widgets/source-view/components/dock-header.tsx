import type { ReactNode } from "react";

import { Icon } from "../../../components/icon";
import { SourcePath } from "../../../components/source-path";

interface Props {
  file: string;
  children: ReactNode;
  onFolder: (path: string) => void;
  onClose: () => void;
}

export function DockHeader({ file, children, onFolder, onClose }: Props) {
  return (
    <header className="bg-panel-side flex h-10 shrink-0 items-center gap-2 pr-1.5 pl-3">
      <div className="min-w-0 flex-1 overflow-hidden">
        <SourcePath file={file} onFolder={onFolder} />
      </div>
      {children}
      <button
        onClick={onClose}
        aria-label="Close the code (Esc)"
        title="Close the code (Esc)"
        className="focus-visible:outline-sun grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-white/70 transition-[color,background-color] duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-2"
      >
        <Icon name="close" className="size-4" />
      </button>
    </header>
  );
}
