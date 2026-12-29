import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { HOUSE_ADDRESS } from "@/constants";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tomanan Transient House",
  description: `Browse the five rooms and their nightly rates at Tomanan Transient House, ${HOUSE_ADDRESS}.`,
};

export const viewport: Viewport = {
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#f1f5f4",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-PH">
      <head>
        <link rel="preload" href="/fonts/dm-sans-core.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/instrument-serif-core.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
