import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aurelia Grand | Boutique Hotel & Resort Booking",
  description:
    "Reserve luxury rooms, coastal suites, and private heritage villas across Bengaluru, Goa, Mumbai, and Jaipur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <body className="antialiased selection:bg-[#C89D54]/25 selection:text-[#111827]">
        {children}
      </body>
    </html>
  );
}
