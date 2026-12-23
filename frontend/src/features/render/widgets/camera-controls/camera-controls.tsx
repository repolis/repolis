import type { RefObject } from "react";

import { reset_camera } from "@/wasm/engine";

import { useCameraZoom } from "../../hooks/use-camera-zoom";
import { CameraButton } from "./components/camera-button";

const NOTCHES_PER_CLICK = 3;

interface Props {
  canvas: RefObject<HTMLCanvasElement | null>;
}

export function CameraControls({ canvas }: Props) {
  const zoom = useCameraZoom(canvas);
  return (
    <div className="flex flex-col gap-2">
      <CameraButton
        icon="plus"
        label="Zoom in"
        detail="Or scroll over the city."
        onClick={() => zoom(NOTCHES_PER_CLICK)}
      />
      <CameraButton
        icon="minus"
        label="Zoom out"
        onClick={() => zoom(-NOTCHES_PER_CLICK)}
      />
      <CameraButton
        icon="center"
        label="Whole city"
        detail="Fly back to the starting view."
        onClick={reset_camera}
      />
    </div>
  );
}
