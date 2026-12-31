import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import LandingHero from "../LandingHero";
import { heroFor } from "@/content/apply/concepts";

// See reading-props.test.ts: vitest compiles JSX with the classic runtime.
(globalThis as { React?: typeof React }).React = React;

const html = renderToStaticMarkup(createElement(LandingHero, { hero: heroFor(), market: "us" }));

describe("LandingHero", () => {
  it("shows Gabriela's photo above the headline", () => {
    expect(html).toContain("gabriela_door.jpg");
    expect(html.indexOf("gabriela_door.jpg")).toBeLessThan(html.indexOf("<h1"));
  });

  it("shows Gabriela's credential and years of experience above the headline", () => {
    const before = html.slice(0, html.indexOf("<h1"));
    expect(before).toContain("trained psychotherapist with 10+ years of experience");
  });

  it("repeats the ad's promise, in one paragraph after the headline", () => {
    const after = html.slice(html.indexOf("</h1>"));
    expect(after.match(/<p\b/g)).toHaveLength(1);
    expect(after).toContain("What 90 days with your chart looks like");
    expect(after).toContain("step-by-step plan");
  });
});
