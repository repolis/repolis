import { useEffect, useState } from "react";

const FRAMES_UNTIL_STEADY = 5;

// The first frame of a city holds the graphics card for a few hundred
// milliseconds, which would swallow any animation started along with it.
export function usePainted(ready: boolean): boolean {
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let left = FRAMES_UNTIL_STEADY;
    let frame = requestAnimationFrame(function count() {
      left -= 1;
      if (left === 0) setPainted(true);
      else frame = requestAnimationFrame(count);
    });
    return () => cancelAnimationFrame(frame);
  }, [ready]);

  return painted;
}
