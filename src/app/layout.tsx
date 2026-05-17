import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FunLand 🦖 Kids Play & Learn Game Platform",
  description: "A super-fun, animated, safe, and rewards-packed browser gaming platform for kids! Play cool mini games, collect achievements, level up, and show your stats!",
  applicationName: "FunLand",
  authors: [{ name: "FunLand Team" }],
  keywords: ["kids games", "educational games", "online games for kids", "balloon pop", "memory card game", "math quiz for kids", "safe kid games"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col font-body bg-[#f0fdf4] text-slate-800 antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
