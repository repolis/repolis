const GLIDE_PER_SECOND = 18;
const SMALLEST_STEP = 0.01;

export function glideStep(left: number, seconds: number): number {
  if (Math.abs(left) < SMALLEST_STEP) return left;
  return left * (1 - Math.exp(-GLIDE_PER_SECOND * Math.max(seconds, 0)));
}
