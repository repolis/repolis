import { useEffect, type RefObject } from "react";

export function useStillPage(canvas: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const keepStill = (e: WheelEvent) => {
      if (e.ctrlKey || e.target === canvas.current) e.preventDefault();
    };
    window.addEventListener("wheel", keepStill, { passive: false });
    return () => window.removeEventListener("wheel", keepStill);
  }, [canvas]);
}
