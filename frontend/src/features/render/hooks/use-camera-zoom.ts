import { useEffect, useRef, type RefObject } from "react";

import { glideStep } from "../utils/camera";

const MS_PER_SECOND = 1000;

function turnWheel(canvas: HTMLCanvasElement | null, notches: number) {
  canvas?.dispatchEvent(
    new WheelEvent("wheel", {
      deltaY: -notches,
      deltaMode: WheelEvent.DOM_DELTA_LINE,
    }),
  );
}

export function useCameraZoom(
  canvas: RefObject<HTMLCanvasElement | null>,
): (notches: number) => void {
  const left = useRef(0);
  const frame = useRef(0);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  function glideFrom(previous: number) {
    frame.current = requestAnimationFrame((now) => {
      const notches = glideStep(left.current, (now - previous) / MS_PER_SECOND);
      left.current -= notches;
      turnWheel(canvas.current, notches);
      if (left.current === 0) frame.current = 0;
      else glideFrom(now);
    });
  }

  return (notches: number) => {
    left.current += notches;
    if (frame.current === 0) glideFrom(performance.now());
  };
}
