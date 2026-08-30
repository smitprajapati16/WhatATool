import type { Metadata, Viewport } from "next";
import { Playfair_Display, Lora } from "next/font/google";
import { Navbar } from "../components/layout/navbar";
import { Footer } from "../components/layout/footer";
import { KofiWidget } from "../components/kofi-widget";
import "./globals.css";

const playfair = Playfair_Display({ 
  subsets: ["latin"],
  variable: "--font-playfair",
});

const lora = Lora({ 
  subsets: ["latin"],
  variable: "--font-lora",
});

export const viewport: Viewport = {
  themeColor: "#f4f1ea",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "WhatATool - Professional AI Background Removal",
  description: "High-definition, 100% automatic image background removal in seconds. Professional precision for creators and businesses.",
  keywords: ["background removal", "AI image editor", "remove bg", "HD image editing"],
  openGraph: {
    title: "WhatATool - Professional AI Background Removal",
    description: "Remove image backgrounds in seconds with AI precision.",
    type: "website",
    locale: "en_US",
    siteName: "WhatATool",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${lora.variable} ${playfair.variable} font-sans`}>
        <div className="min-h-screen flex flex-col bg-background">
          <Navbar />
          <main className="flex-1 flex flex-col">
            {children}
          </main>
          <Footer />
          <KofiWidget />
        </div>
      </body>
    </html>
  );
}