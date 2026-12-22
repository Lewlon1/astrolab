import { createElement } from "react";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { givenEmail, rememberEmail } from "../givenEmail";
import Gate from "@/components/lab/Gate";

(globalThis as { React?: typeof React }).React = React;

const storage = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const inTab = (sessionStorage: unknown) => vi.stubGlobal("window", { sessionStorage });
const gate = () => renderToStaticMarkup(createElement(Gate, { defaultTime: "", onSubmit: () => {}, error: null, submitting: false, sent: null }));

describe("the email given on /apply", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("fills in the Lab sign-up, and leaves the consent box for them to tick", () => {
    inTab(storage());
    rememberEmail("sam@example.org");
    expect(gate()).toContain('value="sam@example.org"');
    expect(gate()).not.toContain("checked");
  });

  it("leaves the Lab sign-up empty for anyone who didn't give one", () => {
    inTab(storage());
    expect(gate()).toMatch(/id="lab-email"[^>]*value=""/);
  });

  it("carries on when the browser blocks storage", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    inTab({ getItem: blocked, setItem: blocked });
    expect(() => rememberEmail("sam@example.org")).not.toThrow();
    expect(givenEmail()).toBe("");
  });
});
