import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://aurum-rates.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aurum · Live Financial & Market Rates Hub (Pakistan & Global)",
    template: "%s · Aurum Market Rates Hub",
  },
  description:
    "Live international and Pakistan gold (24K/22K/21K/18K), silver, USD/PKR interbank & open market, PSO fuel, Bitcoin/crypto, and PSX KSE-100 market rates refreshed every 15 minutes.",
  keywords: [
    "Pakistan gold rate today",
    "Gold rate per tola",
    "USD to PKR today",
    "PSX KSE-100 live",
    "Petrol price in Pakistan",
    "Bitcoin price PKR",
    "Aurum Market Rates Hub",
  ],
  openGraph: {
    type: "website",
    siteName: "Aurum Market Rates Hub",
    title: "Aurum · Live Financial & Market Rates Hub",
    description:
      "Live Pakistan & global gold, silver, currency, fuel, crypto, and KSE-100 rates with automatic fallback sources.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aurum · Live Financial & Market Rates Hub",
    description:
      "Live Pakistan & global gold, silver, currency, fuel, crypto, and KSE-100 rates.",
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
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
