import type { PointerEvent } from "react";

interface Props {
  onResize: (width: number) => void;
}

export function ResizeHandle({ onResize }: Props) {
  function start(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function drag(e: PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    onResize(window.innerWidth - e.clientX);
  }

  return (
    <div
      onPointerDown={start}
      onPointerMove={drag}
      title="Drag to resize"
      className="absolute inset-y-0 -left-1 z-10 w-2 cursor-col-resize hover:bg-sky-400/30"
    />
  );
}
