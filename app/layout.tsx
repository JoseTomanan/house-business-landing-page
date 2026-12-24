import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { HOUSE_ADDRESS } from "@/constants";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/400.css";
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
      <body className="bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
