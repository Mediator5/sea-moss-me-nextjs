import type { Metadata, Viewport } from "next";
// Self-hosted fonts — no Google Fonts request at build or run time.
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";
import { site } from "@/lib/site";
import { AnnouncementBar } from "@/components/announcement-bar";
import { CartDrawer } from "@/components/cart-drawer";
import { CartProvider } from "@/components/cart-provider";
import { CatalogProvider } from "@/components/catalog-provider";
import { getCatalog } from "@/lib/shopify";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  keywords: [
    "sea moss gel",
    "Jamaican sea moss",
    "wildcrafted sea moss",
    "organic sea moss",
    "sea moss benefits",
    "Irish moss gel",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    url: site.url,
    images: [{ url: "/images/og-collection.jpg", width: 1200, height: 630, alt: site.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: ["/images/og-collection.jpg"],
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  // The browser chrome tint on mobile — matches the announcement bar at the
  // very top of the page, so the address bar reads as part of the site.
  themeColor: "#318b98",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Live prices, photos and stock from Shopify, re-read at most once a minute.
  const catalog = await getCatalog();

  return (
    <html lang="en">
      <body className="antialiased">
        <CatalogProvider catalog={catalog}>
        <CartProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-reef-600 focus:px-5 focus:py-3 focus:text-sm focus:text-sand-50"
          >
            Skip to content
          </a>
          <AnnouncementBar />
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <CartDrawer />
        </CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
