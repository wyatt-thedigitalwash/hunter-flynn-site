import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/consent/CookieConsent";
import TermsGate from "@/components/consent/TermsGate";
import AnchorScroll from "@/components/shared/AnchorScroll";
import Splash from "@/components/Splash";
import CartProvider from "@/components/shop/CartProvider";
import CartDrawer from "@/components/shop/CartDrawer";
import { SPLASH_EXEMPT_PREFIXES } from "@/components/consent/splashExempt";
import { isRootsOut } from "@/lib/release";
import { CART_COUNT_COOKIE, SITE } from "@/lib/site";
import { getSeller } from "@/lib/store";

// Re-render every route at most hourly so the pre-save copy flips to "out now"
// on release day without a deploy. See src/lib/release.ts.
export const revalidate = 3600;

// Keep in sync with SPLASH_KEY in src/components/Splash.tsx. Read before paint
// so a visitor who already entered this session never sees the splash flash.
const SPLASH_KEY = "hf_splash_roots_presave";
const splashScript = `try{var e=document.documentElement;if(sessionStorage.getItem('${SPLASH_KEY}')){e.classList.add('splash-entered')}else{var p=location.pathname,x=${JSON.stringify(SPLASH_EXEMPT_PREFIXES)};for(var i=0;i<x.length;i++){if(p===x[i]||p.indexOf(x[i]+'/')===0){e.classList.add('splash-exempt');break}}}}catch(err){}`;

export const metadata: Metadata = {
  metadataBase: new URL("https://hunterflynn.com"),
  title: {
    default: "Hunter Flynn | Appalachian Soul",
    template: "%s | Hunter Flynn",
  },
  description:
    "Official website of Hunter Flynn, singer/songwriter from Pulaski County, Kentucky. New album Roots out October 30.",
  alternates: { canonical: "https://hunterflynn.com" },
  robots: { index: true, follow: true },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "Hunter Flynn | Appalachian Soul",
    description:
      "Official website of Hunter Flynn, singer/songwriter from Pulaski County, Kentucky. New album Roots out October 30.",
    url: "https://hunterflynn.com",
    siteName: "Hunter Flynn",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Hunter Flynn",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@HunterFlynn_",
    creator: "@HunterFlynn_",
    title: "Hunter Flynn | Appalachian Soul",
    description:
      "Official website of Hunter Flynn, singer/songwriter from Pulaski County, Kentucky. New album Roots out October 30.",
    images: ["/og-image.png"],
  },
  other: {
    "theme-color": "#000000",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  name: "Hunter Flynn",
  url: "https://hunterflynn.com",
  description:
    "Singer/songwriter from Pulaski County, Kentucky. Appalachian Soul.",
  genre: "Appalachian Soul",
  sameAs: [
    "https://www.facebook.com/HunterFlynnMusic",
    "https://www.instagram.com/h_nterflynn",
    "https://www.tiktok.com/@hunter_flynn",
    "https://x.com/HunterFlynn_",
    "https://www.youtube.com/@hunterflynn",
    "https://www.bandsintown.com/a/15543032-hunter-flynn",
  ],
  image: "https://hunterflynn.com/og-image.png",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Seller name and policy links for the cart drawer. Cached; null if Shopify
  // cannot be reached, in which case the drawer simply omits them.
  const seller = await getSeller();

  return (
    // suppressHydrationWarning: the splash script below mutates the class list
    // before React hydrates, so server and client markup intentionally differ.
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: splashScript }} />
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://p.typekit.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://use.typekit.net/vct8cdm.css" />
        {/* DIN Condensed, the label's font spec for the "Roots" release. */}
        <link rel="stylesheet" href="https://use.typekit.net/nra2cor.css" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Splash must be the first child of <body> so it exists on first
            paint. Shown once per browser session; never on legal or store
            routes (see consent/splashExempt.ts). */}
        <Splash released={isRootsOut()} />
        <a href="#main-content" className="skip-nav">
          Skip to main content
        </a>
        <AnchorScroll />
        <CartProvider countCookie={CART_COUNT_COOKIE}>
          <Header />
          <main id="main-content" className="flex-1">{children}</main>
          <Footer />
          <CartDrawer seller={seller} maxQuantity={SITE.shop.maxQuantityPerLine} />
        </CartProvider>
        {/* Cookie consent banner. Shows once per new visitor, persisted in
            localStorage; injects nothing before consent is granted. */}
        <CookieConsent />
        {/* Arbitration / class-action notice, shown once right after the cookie
            decision so it is never buried only in the footer. */}
        <TermsGate />
      </body>
    </html>
  );
}
