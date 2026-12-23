import { useEffect, useState, type RefObject } from "react";

import {
  cityWidthBeside,
  fitDock,
  partsFitting,
  startingDock,
} from "../utils/dock-size";

type DockMotion = "still" | "sliding" | "settling";

interface DockWidth {
  width: number;
  cityWidth: number;
  motion: DockMotion;
  drag: (width: number) => void;
  resize: (width: number) => void;
  reset: () => void;
}

export function useDockWidth(
  open: boolean,
  frame: RefObject<HTMLElement | null>,
): DockWidth {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [wanted, setWanted] = useState<number | null>(null);
  const [motion, setMotion] = useState<DockMotion>("still");
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    setMotion("sliding");
  }

  useEffect(() => {
    function measure() {
      setMotion("still");
      setWindowWidth(window.innerWidth);
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const width = fitDock(wanted ?? startingDock(windowWidth), windowWidth);
  const cityWidth = cityWidthBeside(open ? width : null, windowWidth);

  function resize(next: number) {
    setMotion("still");
    setWanted(fitDock(next, windowWidth));
  }

  function reset() {
    setMotion("settling");
    setWanted(null);
  }

  // Past React: a render of the page per pointer move takes longer than a frame.
  function drag(next: number) {
    const dragged = fitDock(next, windowWidth);
    const left = cityWidthBeside(dragged, windowWidth);
    frame.current?.style.setProperty("--dock-width", `${dragged}px`);
    frame.current?.style.setProperty("--city-width", `${left}px`);
    if (partsFitting(left) !== partsFitting(cityWidth)) setWanted(dragged);
  }

  return { width, cityWidth, motion, drag, resize, reset };
}
