import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { QueryProvider } from "@/components/providers/query-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL || "https://pitchora-client.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  applicationName: "Pitchora",
  title: {
    default: "Pitchora — Smart Turf Booking",
    template: "%s | Pitchora",
  },
  description: "Find your turf. Book your hour. Play your game.",
  keywords: [
    "Pitchora",
    "turf booking",
    "sports venue booking",
    "Dhaka turf",
    "futsal booking",
  ],
  openGraph: {
    type: "website",
    siteName: "Pitchora",
    title: "Pitchora — Smart Turf Booking",
    description: "Find your turf. Book your hour. Play your game.",
    url: appUrl,
  },
  twitter: {
    card: "summary",
    title: "Pitchora — Smart Turf Booking",
    description: "Find your turf. Book your hour. Play your game.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider>
          {children}
          <Toaster theme="light" />
        </QueryProvider>
      </body>
    </html>
  );
}
