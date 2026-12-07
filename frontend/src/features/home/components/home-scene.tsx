import type { CSSProperties } from "react";

import cloudBank from "../assets/cloud-bank.webp";
import cloudLarge from "../assets/cloud-large.webp";
import cloudMedium from "../assets/cloud-medium.webp";
import cloudSmall from "../assets/cloud-small.webp";
import islandSmall from "../assets/island-1440.webp";
import island from "../assets/island.webp";

type Anchor = "top-left" | "top-right" | "bottom-left" | "bottom-center";

interface Drift {
  distance: number;
  seconds: number;
}

interface Layer {
  name: string;
  src: string;
  srcSet?: string;
  anchor: Anchor;
  x: number;
  y: number;
  width: number;
  height: number;
  drift?: Drift;
  className?: string;
}

const ISLAND_SRCSET = `${islandSmall} 1440w, ${island} 2880w`;
const ISLAND_SIZES = "(max-width: 767px) 255vw, 152vw";

const LAYERS: Layer[] = [
  {
    name: "cloud bank",
    src: cloudBank,
    anchor: "bottom-center",
    x: 0,
    y: -91,
    width: 1606,
    height: 182,
    drift: { distance: 18, seconds: 60 },
  },
  {
    name: "island edge",
    src: island,
    srcSet: ISLAND_SRCSET,
    anchor: "top-right",
    x: -1430,
    y: -840,
    width: 2190,
    height: 1368,
  },
  {
    name: "city corner",
    src: island,
    srcSet: ISLAND_SRCSET,
    anchor: "bottom-left",
    x: -961,
    y: -657,
    width: 1883,
    height: 1176,
  },
  {
    name: "large cloud",
    src: cloudLarge,
    anchor: "top-left",
    x: 30,
    y: 72,
    width: 432,
    height: 250,
    drift: { distance: 28, seconds: 52 },
    className: "max-md:translate-y-20",
  },
  {
    name: "small cloud",
    src: cloudSmall,
    anchor: "top-left",
    x: 398,
    y: 67,
    width: 206,
    height: 144,
    drift: { distance: -20, seconds: 38 },
    className: "max-lg:hidden",
  },
  {
    name: "medium cloud",
    src: cloudMedium,
    anchor: "top-right",
    x: 51,
    y: 179,
    width: 323,
    height: 202,
    drift: { distance: -26, seconds: 46 },
  },
];

function scaled(value: number): string {
  return `calc(${value} * var(--u))`;
}

function placement(layer: Layer): CSSProperties {
  const size = { width: scaled(layer.width), height: scaled(layer.height) };
  switch (layer.anchor) {
    case "top-left":
      return { ...size, left: scaled(layer.x), top: scaled(layer.y) };
    case "top-right":
      return { ...size, right: scaled(layer.x), top: scaled(layer.y) };
    case "bottom-left":
      return { ...size, left: scaled(layer.x), bottom: scaled(layer.y) };
    case "bottom-center":
      return {
        ...size,
        left: `calc(50% - ${scaled(layer.width / 2)})`,
        bottom: scaled(layer.y),
      };
  }
}

function driftStyle(drift: Drift | undefined): CSSProperties {
  if (!drift) return {};
  return {
    "--drift-distance": `${drift.distance}px`,
    "--drift-duration": `${drift.seconds}s`,
  } as CSSProperties;
}

export function HomeScene() {
  return (
    <div
      aria-hidden
      className="scene-unit motion-safe:animate-appear pointer-events-none absolute inset-0"
    >
      {LAYERS.map((layer) => (
        <img
          key={layer.name}
          src={layer.src}
          srcSet={layer.srcSet}
          sizes={layer.srcSet ? ISLAND_SIZES : undefined}
          alt=""
          draggable={false}
          decoding="async"
          style={{ ...placement(layer), ...driftStyle(layer.drift) }}
          className={`absolute max-w-none select-none ${layer.drift ? "motion-safe:animate-drift" : ""} ${layer.className ?? ""}`}
        />
      ))}
      <div className="rounded-card absolute inset-3 border-2 border-white/35 md:inset-5" />
    </div>
  );
}
