import "@/app/globals.css";
import { Metadata } from "next";
import { Inter } from "next/font/google";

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
    icon: "/icon.svg",
  },
  verification: {
    google: "lHiqAb2Wz3CC79Cij9N9rczBcGPCNtBhPKqJOY5zuuA"
  },
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} font-sans antialiased font-normal`}>
        {children}
      </body>
    </html>
  );
}

