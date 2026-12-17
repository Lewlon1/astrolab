import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Outfit,
  Syne,
  Fraunces,
  Instrument_Serif,
  Spectral,
  DM_Mono,
  Caveat,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import ManyChatScript from "@/components/ManyChatScript";
import MetaPixel from "@/components/MetaPixel";
import { ConsentProvider } from "@/context/ConsentContext";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600"],
  variable: "--font-outfit",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

// Editorial Cosmic fonts (public homepage redesign)
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const spectral = Spectral({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-spectral",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  // www is the canonical host (the bare domain redirects to it). Also makes
  // relative OG image URLs absolute, which IG/WhatsApp/FB previews require.
  metadataBase: new URL("https://www.theastropsychelab.com"),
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
    siteName: "The Astro Psyche Lab",
    locale: "en_GB",
    alternateLocale: ["es_ES"],
    type: "website",
    images: [
      {
        url: "/images/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Gabriela, psychotherapist and astrologer — The Astro Psyche Lab",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/og-default.jpg"],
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
      <head>
        {/* Booking popups load from Cal.com — open the connection early. */}
        <link rel="preconnect" href="https://app.cal.com" />
      </head>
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
