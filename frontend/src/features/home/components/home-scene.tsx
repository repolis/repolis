import type { CSSProperties } from "react";

import cloudBank from "../assets/cloud-bank.webp";
import cloudLarge from "../assets/cloud-large.webp";
import cloudMedium from "../assets/cloud-medium.webp";
import cloudSmall from "../assets/cloud-small.webp";
import islandCorner from "../assets/island-corner.webp";
import islandEdge from "../assets/island-edge.webp";

type Anchor = "top-left" | "top-right" | "bottom-left" | "bottom-center";

interface Layer {
  name: string;
  src: string;
  anchor: Anchor;
  x: number;
  y: number;
  width: number;
  height: number;
  className?: string;
}

const LAYERS: Layer[] = [
  {
    name: "cloud bank",
    src: cloudBank,
    anchor: "bottom-center",
    x: 0,
    y: -91,
    width: 1606,
    height: 182,
  },
  // Crops from scripts/images.sh: the fractions keep the scale the whole
  // island was drawn at and put each cut edge just off screen.
  {
    name: "island edge",
    src: islandEdge,
    anchor: "top-right",
    x: -3.46,
    y: -3.24,
    width: 763.46,
    height: 531.24,
  },
  {
    name: "city corner",
    src: islandCorner,
    anchor: "bottom-left",
    x: -3.15,
    y: -3.01,
    width: 925.15,
    height: 522.01,
  },
  {
    name: "large cloud",
    src: cloudLarge,
    anchor: "top-left",
    x: 30,
    y: 72,
    width: 432,
    height: 250,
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
          alt=""
          draggable={false}
          decoding="async"
          style={placement(layer)}
          className={`absolute max-w-none select-none ${layer.className ?? ""}`}
        />
      ))}
      <div className="rounded-card absolute inset-3 border-2 border-white/35 md:inset-5" />
    </div>
  );
}
