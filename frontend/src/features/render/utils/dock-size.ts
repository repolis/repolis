const START_WIDTH_SHARE = 0.36;
const START_WIDTH_MAX_PX = 680;
const MIN_DOCK_PX = 360;
const CITY_KEPT_PX = 480;
const RAIL_AND_MARGINS_PX = 60;
const GUTTER_PX = 6;
const FITS_FROM_PX = {
  panel: 290,
  date: 440,
  counts: 640,
  status: 640,
  legend: 700,
};

const ROOM_FOR_BOTH_PX =
  RAIL_AND_MARGINS_PX + FITS_FROM_PX.panel + GUTTER_PX + MIN_DOCK_PX;

type CityPart = keyof typeof FITS_FROM_PX;

export function startingDock(windowWidth: number): number {
  return Math.min(windowWidth * START_WIDTH_SHARE, START_WIDTH_MAX_PX);
}

export function fitDock(wanted: number, windowWidth: number): number {
  if (windowWidth < ROOM_FOR_BOTH_PX) return windowWidth;
  const widest = Math.max(windowWidth - CITY_KEPT_PX, MIN_DOCK_PX);
  return Math.round(Math.min(Math.max(wanted, MIN_DOCK_PX), widest));
}

export function cityWidthBeside(
  dock: number | null,
  windowWidth: number,
): number {
  const room = windowWidth - RAIL_AND_MARGINS_PX;
  return dock === null ? room : Math.max(room - dock - GUTTER_PX, 0);
}

export function fitsCity(part: CityPart, cityWidth: number): boolean {
  return cityWidth >= FITS_FROM_PX[part];
}

export function partsFitting(cityWidth: number): number {
  return Object.values(FITS_FROM_PX).filter((from) => cityWidth >= from).length;
}
