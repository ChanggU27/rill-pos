import "@/app/globals.css";
import { Metadata } from "next";
import { Inter } from "next/font/google";
import { connection } from "next/server";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  fallback: ["sans-serif"],
  display: "swap"
});

export const metadata: Metadata = {
  title: {
    template: "%s | RILL POS",
    default: "RILL POS | Water Refilling Station Management System",
  },
  description:
    "Point of Sale, Sales Analytics, and Inventory Management for Water Refilling Stations",
  icons: {
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  appleWebApp: {
    title: "RILL POS",
  },
  verification: {
    google: "lHiqAb2Wz3CC79Cij9N9rczBcGPCNtBhPKqJOY5zuuA",
  },
};


export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  //Nonces are generated per request
  await connection();
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} font-sans antialiased font-normal`}>
        {children}
      </body>
    </html>
  );
}

