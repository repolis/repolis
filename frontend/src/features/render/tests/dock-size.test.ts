import { describe, expect, it } from "vitest";

import {
  cityWidthBeside,
  fitDock,
  fitsCity,
  partsFitting,
  startingDock,
} from "../utils/dock-size";

describe("startingDock", () => {
  it("leaves most of the window to the city", () => {
    expect(startingDock(1440)).toBeCloseTo(518.4);
  });

  it("stops growing once a line of code fits", () => {
    expect(startingDock(2560)).toBe(680);
  });
});

describe("fitDock", () => {
  it("keeps the wanted width when it fits", () => {
    expect(fitDock(648, 1440)).toBe(648);
  });

  it("leaves room for the city", () => {
    expect(fitDock(1300, 1440)).toBe(960);
  });

  it("never gets too narrow to read, even in a small window", () => {
    expect(fitDock(100, 1440)).toBe(360);
    expect(fitDock(648, 768)).toBe(360);
  });

  it("takes the whole window when the city has no room beside it", () => {
    expect(fitDock(518, 700)).toBe(700);
    expect(cityWidthBeside(fitDock(518, 430), 430)).toBe(0);
  });
});

describe("cityWidthBeside", () => {
  it("is the whole frame while the code is closed", () => {
    expect(cityWidthBeside(null, 1440)).toBe(1380);
  });

  it("is what the dock leaves over while it is open", () => {
    expect(cityWidthBeside(648, 1440)).toBe(726);
    expect(cityWidthBeside(360, 375)).toBe(0);
  });
});

describe("fitsCity", () => {
  it("shows a part from its own width on", () => {
    expect(fitsCity("legend", 699)).toBe(false);
    expect(fitsCity("legend", 700)).toBe(true);
  });
});

describe("partsFitting", () => {
  it("changes only where a part appears or goes away", () => {
    expect(partsFitting(289)).toBe(0);
    expect(partsFitting(500)).toBe(partsFitting(600));
    expect(partsFitting(699)).toBeLessThan(partsFitting(700));
  });
});
