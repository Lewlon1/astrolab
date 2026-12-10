"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { track } from "@/lib/analytics/track";
import { defaultConsent, readGeoCookie } from "@/lib/consent/region";

/**
 * Marketing-cookie consent for GDPR / ePrivacy.
 *
 * "unset"   — visitor hasn't chosen yet → show the banner, load nothing.
 * "granted" — marketing cookies allowed → Meta Pixel + ManyChat may load/fire.
 * "denied"  — marketing cookies refused → keep everything off.
 *
 * Only "necessary" cookies (none third-party here) run without consent, except in
 * opt-out countries (US, see lib/consent/region.ts): there marketing starts "granted"
 * with no banner unless the browser sends Global Privacy Control, and "Cookie Settings"
 * turns it off. That default is not stored, so it follows the visitor's current country.
 * Vercel Analytics is cookieless and stays always-on.
 */
export type ConsentState = "unset" | "granted" | "denied";

type ConsentContextValue = {
  consent: ConsentState;
  /** true once the visitor accepted marketing cookies, or by default in an opt-out country. */
  marketingAllowed: boolean;
  /** banner is shown when undecided, or when the visitor re-opens settings. */
  bannerVisible: boolean;
  accept: () => void;
  reject: () => void;
  openSettings: () => void;
};

const ConsentContext = createContext<ConsentContextValue | undefined>(undefined);

const STORAGE_KEY = "apl.consent.marketing.v1";

/**
 * Records the banner choice in our own (cookieless, first-party) analytics, so we
 * know what share of ad visitors the Meta pixel can see at all (readiness plan
 * change 7). Holds no identifier beyond the analytics session; skipped for
 * browsers flagged with ?internal=1, like every other event.
 */
function logChoice(choice: "granted" | "denied") {
  try {
    track("interaction", "cookie_choice", { choice, path: window.location.pathname });
  } catch {
    // analytics must never break the banner
  }
}

/** Global Privacy Control signal (Sec-GPC), which some browsers and extensions send. */
function gpc(): boolean {
  try {
    return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  } catch {
    return false;
  }
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  // Start "unset" with the banner hidden so server and first client render match;
  // the real value is read from localStorage in the mount effect below.
  const [consent, setConsent] = useState<ConsentState>("unset");
  const [bannerVisible, setBannerVisible] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "granted" || stored === "denied") {
        setConsent(stored);
      } else if (defaultConsent(readGeoCookie(), gpc()) === "granted") {
        // Opt-out country (US): on by default, no banner. Not persisted.
        setConsent("granted");
      } else {
        // No prior choice → prompt.
        setBannerVisible(true);
      }
    } catch {
      // localStorage unavailable (private mode, etc.) — prompt, persist best-effort.
      setBannerVisible(true);
    }
  }, []);

  const persist = useCallback((value: "granted" | "denied") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // noop
    }
  }, []);

  const accept = useCallback(() => {
    setConsent("granted");
    setBannerVisible(false);
    persist("granted");
    logChoice("granted");
  }, [persist]);

  const reject = useCallback(() => {
    setConsent("denied");
    setBannerVisible(false);
    persist("denied");
    logChoice("denied");
    // If the pixel already loaded earlier this session (withdrawal), tell Meta to
    // stop sending. On the next page load it won't be mounted at all.
    try {
      window.fbq?.("consent", "revoke");
    } catch {
      // noop
    }
  }, [persist]);

  const openSettings = useCallback(() => {
    setBannerVisible(true);
  }, []);

  return (
    <ConsentContext.Provider
      value={{
        consent,
        marketingAllowed: consent === "granted",
        bannerVisible,
        accept,
        reject,
        openSettings,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error("useConsent must be used inside <ConsentProvider>");
  }
  return ctx;
}

/**
 * Non-React reader for the stored marketing-consent choice. Useful for
 * imperative / future server-bound code paths (e.g. passing a consent flag to a
 * server-side Conversions API call). Returns false during SSR.
 */
export function hasMarketingConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "granted" || stored === "denied") return stored === "granted";
    return defaultConsent(readGeoCookie(), gpc()) === "granted";
  } catch {
    return false;
  }
}
