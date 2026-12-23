import { describe, expect, it } from "vitest";

import { glideStep } from "../utils/camera";

const FRAME = 1 / 60;

function glide(from: number, seconds: number): number[] {
  const steps: number[] = [];
  let left = from;
  while (left !== 0) {
    const step = glideStep(left, seconds);
    steps.push(step);
    left -= step;
  }
  return steps;
}

describe("glideStep", () => {
  it("covers the whole way and stops", () => {
    const total = glide(3, FRAME).reduce((sum, step) => sum + step, 0);
    expect(total).toBeCloseTo(3);
  });

  it("works the same way in both directions", () => {
    expect(glideStep(-3, FRAME)).toBe(-glideStep(3, FRAME));
  });

  it("covers the same way at any frame rate", () => {
    const [slow] = glide(3, FRAME);
    const [first, second] = glide(3, FRAME / 2);
    expect(first + second).toBeCloseTo(slow);
  });

  it("does not move back when the clock is behind", () => {
    expect(glideStep(3, -FRAME)).toBe(0);
  });
});
