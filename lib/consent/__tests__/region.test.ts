import { describe, expect, it } from "vitest";
import { defaultConsent, normalizeCountry } from "../region";

describe("consent defaults by country", () => {
  it("starts US visitors opted in, everyone else at the banner", () => {
    expect(defaultConsent("US", false)).toBe("granted");
    for (const c of ["GB", "ES", "DE", "FR", "CA", null]) expect(defaultConsent(c, false)).toBe("unset");
  });

  it("respects Global Privacy Control, even in the US", () => {
    expect(defaultConsent("US", true)).toBe("unset");
  });

  it("accepts only 2-letter country codes", () => {
    expect(normalizeCountry(" us ")).toBe("US");
    expect(normalizeCountry("USA")).toBeNull();
    expect(normalizeCountry("")).toBeNull();
    expect(normalizeCountry(null)).toBeNull();
  });
});
