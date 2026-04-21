/**
 * Layout tổng của toàn bộ ứng dụng.
 * Thiết lập Font, SEO meta tags và các Provider toàn cục (Tooltip, Toaster).
 */
import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CourtBooker | High-performance sports court booking",
  description: "Professional grade sports facilities at your fingertips. Book instantly, play today.",
};

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { ClerkProvider } from "@clerk/nextjs";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${inter.variable} ${manrope.variable} h-full antialiased light`}
      >
        <body className="min-h-full flex flex-col font-sans">
          <TooltipProvider>
            {children}
          </TooltipProvider>
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
