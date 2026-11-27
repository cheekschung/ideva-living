import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import { site } from "@/lib/site";
import "./globals.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });
const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-inter" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "IDEVA Living — Architectural Tiles & Surfaces, Thailand",
    template: "%s — IDEVA Living",
  },
  description: site.description,
  keywords: [
    "swimming pool tiles Thailand",
    "pool mosaic",
    "decorative tiles",
    "terracotta tiles",
    "natural stone",
    "custom tiles",
    "architectural surfaces",
    "IDEVA",
    "BLEZZ",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "IDEVA Living — Beyond the Surface." }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#f4efe7",
};

const GA = process.env.NEXT_PUBLIC_GA_ID;

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  email: site.contact.email,
  telephone: site.contact.phones.map((p) => p.label),
  slogan: site.tagline,
  address: {
    "@type": "PostalAddress",
    streetAddress: "66 Soi Borommaratchachonnani 55, Borommaratchachonnani Rd",
    addressLocality: "Taling Chan, Bangkok",
    postalCode: "10170",
    addressCountry: "TH",
  },
  sameAs: site.social.map((s) => s.href),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="label sr-only z-[60] bg-char px-4 py-3 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        {GA && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
