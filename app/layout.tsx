import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import ManyChatScript from "@/components/ManyChatScript";
import MetaPixel from "@/components/MetaPixel";
import { ConsentProvider } from "@/context/ConsentContext";
import "./globals.css";

// The font files are in app/fonts, not fetched from Google while building: Google sometimes
// answers with an address Next can't read, which failed the whole deploy (24 Dec 2026).
// They are Google's own "latin" files (English and Spanish); licences are beside them.
//
// Font preloading (readiness plan change 6): every page used to preload all 17
// font files (~430 KB) before showing text. Only the three families the first
// screen of the public and /apply pages needs are preloaded now: Spectral (the
// .editorial-page body), Fraunces (headlines) and DM Mono (labels). The rest still
// load, on demand, when a page actually uses them; display: "swap" shows a
// fallback meanwhile.
const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-normal-variable.woff2", weight: "300 600", style: "normal" },
    { path: "./fonts/cormorant-garamond-italic-variable.woff2", weight: "300 600", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  preload: false,
});

const outfit = localFont({
  src: [
    { path: "./fonts/outfit-normal-variable.woff2", weight: "200 600", style: "normal" },
  ],
  variable: "--font-outfit",
  display: "swap",
  preload: false,
});

const syne = localFont({
  src: [
    { path: "./fonts/syne-normal-variable.woff2", weight: "400 800", style: "normal" },
  ],
  variable: "--font-syne",
  display: "swap",
  preload: false,
});

// Editorial Cosmic fonts (public homepage redesign)
const fraunces = localFont({
  src: [
    { path: "./fonts/fraunces-normal-variable.woff2", weight: "300 500", style: "normal" },
    { path: "./fonts/fraunces-italic-variable.woff2", weight: "300 500", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const instrumentSerif = localFont({
  src: [
    { path: "./fonts/instrument-serif-normal-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic-400.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  preload: false,
});

const spectral = localFont({
  src: [
    { path: "./fonts/spectral-normal-300.woff2", weight: "300", style: "normal" },
    { path: "./fonts/spectral-italic-300.woff2", weight: "300", style: "italic" },
    { path: "./fonts/spectral-normal-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/spectral-italic-400.woff2", weight: "400", style: "italic" },
    { path: "./fonts/spectral-normal-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/spectral-italic-500.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-spectral",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const dmMono = localFont({
  src: [
    { path: "./fonts/dm-mono-normal-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-mono-normal-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-dm-mono",
  display: "swap",
});

const caveat = localFont({
  src: [
    { path: "./fonts/caveat-normal-variable.woff2", weight: "400 700", style: "normal" },
  ],
  variable: "--font-caveat",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "The Astro Psyche Lab | Astrology Meets Psychology",
    template: "%s | The Astro Psyche Lab",
  },
  description:
    "Astrology meets psychology. Birth chart readings, synastry, astrocartography, and cosmic workshops in Barcelona.",
  openGraph: {
    title: "The Astro Psyche Lab",
    description:
      "Astrology meets psychology. Birth chart readings, synastry, astrocartography, and cosmic workshops in Barcelona.",
    url: "https://theastropsychelab.com",
    siteName: "The Astro Psyche Lab",
    locale: "en_GB",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${outfit.variable} ${syne.variable} ${fraunces.variable} ${instrumentSerif.variable} ${spectral.variable} ${dmMono.variable} ${caveat.variable}`}
    >
      <body className="antialiased font-body">
        <ConsentProvider>
          <MetaPixel />
          {children}
          <ManyChatScript />
        </ConsentProvider>
        <Analytics />
      </body>
    </html>
  );
}
