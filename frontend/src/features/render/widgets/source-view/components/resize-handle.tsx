import { useRef, type KeyboardEvent, type PointerEvent } from "react";

const KEY_STEP_PX = 32;

interface Props {
  width: number;
  onDrag: (width: number) => void;
  onResize: (width: number) => void;
  onReset: () => void;
}

export function ResizeHandle({ width, onDrag, onResize, onReset }: Props) {
  const grip = useRef({ x: 0, width: 0, dragged: 0 });

  function start(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { x: e.clientX, width, dragged: width };
    onResize(width);
  }

  function drag(e: PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { x, width: from } = grip.current;
    grip.current.dragged = from + x - e.clientX;
    onDrag(grip.current.dragged);
  }

  function release() {
    onResize(grip.current.dragged);
  }

  function step(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") onResize(width + KEY_STEP_PX);
    if (e.key === "ArrowRight") onResize(width - KEY_STEP_PX);
    if (e.key === "Enter") onReset();
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Width of the code window"
      aria-valuenow={width}
      tabIndex={0}
      onPointerDown={start}
      onPointerMove={drag}
      onPointerUp={release}
      onPointerCancel={release}
      onDoubleClick={onReset}
      onKeyDown={step}
      title="Drag to resize, double-click to reset"
      className="group absolute inset-y-0 -left-1 z-10 grid w-3.5 cursor-col-resize touch-none place-items-center outline-none max-[45rem]:hidden"
    >
      <span className="bg-panel/30 group-hover:bg-panel group-active:bg-panel group-focus-visible:bg-sun ease-snappy h-10 w-1 rounded-full transition-[background-color,scale] duration-150 motion-safe:group-active:scale-y-150" />
    </div>
  );
}
