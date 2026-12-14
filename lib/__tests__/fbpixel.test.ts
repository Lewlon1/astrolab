import { afterEach, describe, expect, it, vi } from "vitest";
import {
  adMatchParams,
  leadEventId,
  onceInSession,
  pixelHostAllowed,
  scheduleEventId,
  trackBookedCall,
  trackRegistration,
} from "../fbpixel";

function fakeStore() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

/** A browser on `hostname` with a loaded pixel. */
function browser(hostname: string) {
  const fbq = vi.fn();
  vi.stubGlobal("window", { location: { hostname, search: "" }, fbq, sessionStorage: fakeStore() });
  vi.stubGlobal("document", { cookie: "" });
  return fbq;
}

afterEach(() => vi.unstubAllGlobals());

describe("pixelHostAllowed", () => {
  it("allows only the production domain, with and without www", () => {
    expect(pixelHostAllowed("theastropsychelab.com")).toBe(true);
    expect(pixelHostAllowed("www.theastropsychelab.com")).toBe(true);
    expect(pixelHostAllowed("WWW.TheAstroPsycheLab.com")).toBe(true);
  });

  it("refuses Vercel previews, localhost and look-alikes", () => {
    expect(pixelHostAllowed("astrolab-git-feat-apply-lp-lonsdale744-6467s-projects.vercel.app")).toBe(false);
    expect(pixelHostAllowed("localhost")).toBe(false);
    expect(pixelHostAllowed("theastropsychelab.com.evil.test")).toBe(false);
    expect(pixelHostAllowed("")).toBe(false);
    expect(pixelHostAllowed(null)).toBe(false);
  });
});

describe("event IDs", () => {
  it("Lead and Schedule use distinct IDs built from the lead", () => {
    expect(leadEventId("abc")).toBe("lead_abc");
    expect(scheduleEventId("abc")).toBe("schedule_abc");
  });
});

describe("onceInSession", () => {
  it("runs once per key, also across page loads sharing the session", () => {
    const store = fakeStore();
    const fn = vi.fn();
    expect(onceInSession("k-once-1", fn, store)).toBe(true);
    expect(onceInSession("k-once-1", fn, store)).toBe(false);
    expect(fn).toHaveBeenCalledTimes(1);
    // A key already in the session (e.g. after back-navigation reloads the page) is skipped.
    store.setItem("k-once-2", "1");
    expect(onceInSession("k-once-2", fn, store)).toBe(false);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("still guards in-page when storage is unavailable", () => {
    const fn = vi.fn();
    expect(onceInSession("k-once-3", fn, null)).toBe(true);
    expect(onceInSession("k-once-3", fn, null)).toBe(false);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe("trackBookedCall", () => {
  it("sends Lead and Schedule once each, with their event IDs", () => {
    const fbq = browser("www.theastropsychelab.com");
    trackBookedCall({ leadId: "L1", market: "us" });
    trackBookedCall({ leadId: "L1", market: "us" });
    const tracks = fbq.mock.calls.filter((c) => c[0] === "track");
    expect(tracks).toEqual([
      ["track", "Lead", { content_name: "q1_lab_discovery_call", market: "us" }, { eventID: "lead_L1" }],
      ["track", "Schedule", { content_name: "lp_r1_call" }, { eventID: "schedule_L1" }],
    ]);
  });

  it("sends nothing on a preview deployment", () => {
    const fbq = browser("astrolab-git-claude-kind-cray-s3vhdt-lonsdale744-6467s-projects.vercel.app");
    trackBookedCall({ leadId: "L2", market: "us" });
    expect(fbq).not.toHaveBeenCalled();
  });
});

describe("trackRegistration", () => {
  it("sends CompleteRegistration, never Lead", () => {
    const fbq = browser("theastropsychelab.com");
    trackRegistration(undefined, "newsletter");
    expect(fbq).toHaveBeenCalledWith("track", "CompleteRegistration", { content_name: "newsletter" });
    expect(fbq.mock.calls.some((c) => c[1] === "Lead")).toBe(false);
  });
});

describe("adMatchParams", () => {
  it("lets the server send Schedule only from production with consent", () => {
    browser("www.theastropsychelab.com");
    expect(adMatchParams(true)).toMatchObject({ "metadata[ad_ok]": "1" });
    expect(adMatchParams(false)).toEqual({});
    browser("localhost");
    expect(adMatchParams(true)).toEqual({});
  });
});
