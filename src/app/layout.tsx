import type { Metadata } from "next";
import { Grenze_Gotisch, Outfit } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const grenze = Grenze_Gotisch({ subsets: ["latin"], variable: "--font-grenze" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

import LayoutWrapper from "@/components/LayoutWrapper";

export const metadata: Metadata = {
  title: "Julens Spelkväll",
  description: "Festliga pussel och spel för julhelgen",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv">
      <body className={`${grenze.variable} ${outfit.variable} antialiased font-sans`}>
        <LayoutWrapper>
          {children}
        </LayoutWrapper>
      </body>
    </html>
  );
}
