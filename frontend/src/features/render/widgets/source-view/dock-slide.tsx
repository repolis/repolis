import type { ReactNode } from "react";

import { ResizeHandle } from "./components/resize-handle";

interface Props {
  open: boolean;
  width: number;
  onDrag: (width: number) => void;
  onResize: (width: number) => void;
  onReset: () => void;
  children: ReactNode;
}

export function DockSlide({
  open,
  width,
  onDrag,
  onResize,
  onReset,
  children,
}: Props) {
  return (
    <div
      inert={!open}
      className={`ease-snappy bg-paper absolute inset-y-0 right-0 z-50 w-[calc(min(var(--dock-width),100%)+0.375rem)] pl-1.5 transition-[translate] duration-300 ${open ? "" : "translate-x-full"}`}
    >
      <div className="inner-corner-top absolute top-0 -left-4 size-4" />
      <div className="inner-corner-bottom absolute bottom-0 -left-4 size-4" />
      <ResizeHandle
        width={width}
        onDrag={onDrag}
        onResize={onResize}
        onReset={onReset}
      />
      {children}
    </div>
  );
}
