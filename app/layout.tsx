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
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-PH">
      <body className="bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
