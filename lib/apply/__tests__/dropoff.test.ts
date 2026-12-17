import { describe, expect, it } from "vitest";
import { furthestOf, leftAt, milestonesPassed, mostVisible, playedBetween } from "../dropoff";

describe("mostVisible", () => {
  it("picks the section filling most of the screen", () => {
    const s = [
      { name: "booking_form", top: -500, bottom: 100 },
      { name: "video", top: 124, bottom: 560 },
      { name: "call_steps", top: 600, bottom: 1400 },
    ];
    expect(mostVisible(s, 800)).toBe("video");
  });
  it("is null when every section is off screen", () => {
    expect(mostVisible([{ name: "faq", top: -900, bottom: -10 }], 800)).toBeNull();
  });
});

describe("leftAt", () => {
  // iPhone 13 at the "Not right now" step: the short form step leaves the video taller on screen.
  const notNowStep = [
    { name: "booking_form", top: 0, bottom: 294 },
    { name: "video", top: 342, bottom: 900 },
  ];
  it("counts a started form that is still on screen as the form", () => {
    expect(leftAt(notNowStep, 664, true)).toBe("booking_form");
  });
  it("goes by the biggest section when the form was never started", () => {
    expect(leftAt(notNowStep, 664, false)).toBe("video");
  });
  it("goes by the biggest section when the form is scrolled mostly off screen", () => {
    const s = [
      { name: "booking_form", top: -500, bottom: 100 },
      { name: "video", top: 124, bottom: 560 },
    ];
    expect(leftAt(s, 664, true)).toBe("video");
  });
  it("is null when nothing is showing", () => {
    expect(leftAt([{ name: "faq", top: -900, bottom: -10 }], 800, true)).toBeNull();
  });
});

describe("furthestOf", () => {
  it("never goes backwards when they scroll up", () => {
    expect(furthestOf(null, "hero")).toBe("hero");
    expect(furthestOf("offer", "video")).toBe("offer");
    expect(furthestOf("video", "offer")).toBe("offer");
  });
});

describe("video progress", () => {
  it("counts normal playback and ignores jumps and replays", () => {
    expect(playedBetween(1, 1.25)).toBe(0.25);
    expect(playedBetween(59, 0)).toBe(0);
    expect(playedBetween(5, 30)).toBe(0);
  });
  it("reports each milestone once as it is passed", () => {
    expect(milestonesPassed(10, 26)).toEqual([25]);
    expect(milestonesPassed(26, 40)).toEqual([]);
    expect(milestonesPassed(0, 80)).toEqual([25, 50, 75]);
  });
});
