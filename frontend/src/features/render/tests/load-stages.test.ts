import { describe, expect, it } from "vitest";

import {
  stageLabel,
  stageNamed,
  stageShare,
  stepOf,
  STEPS_TO_CITY,
} from "../utils/load-stages";

describe("stageLabel", () => {
  it("names the stage", () => {
    expect(stageLabel(stageNamed("cloning"))).toBe("Cloning the repository");
  });

  it("counts when the server reports a total", () => {
    expect(stageLabel({ name: "naming", done: 3, total: 16 })).toBe(
      "Naming the districts, 3 of 16",
    );
  });

  it("falls back to the server's own name", () => {
    expect(stageLabel(stageNamed("polishing"))).toBe("polishing");
  });
});

describe("stageShare", () => {
  it("is unknown until the server counts", () => {
    expect(stageShare(stageNamed("parsing"))).toBeNull();
  });

  it("is the part already done", () => {
    expect(stageShare({ name: "naming", done: 4, total: 16 })).toBe(0.25);
  });
});

describe("stepOf", () => {
  it("counts the steps finished before this one", () => {
    expect(stepOf(stageNamed("engine"))).toBe(0);
    expect(stepOf(stageNamed("linking"))).toBe(STEPS_TO_CITY - 1);
  });

  it("is complete once the city stands", () => {
    expect(stepOf(stageNamed("naming"))).toBe(STEPS_TO_CITY);
  });
});
