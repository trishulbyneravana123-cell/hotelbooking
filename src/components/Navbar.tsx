"use client";

import { CalendarCheck2, Compass, Sparkles } from "lucide-react";
import { CurrencyCode } from "@/lib/types";

interface NavbarProps {
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  bookingsCount: number;
  onOpenBookings: () => void;
}

export function Navbar({
  currency,
  onCurrencyChange,
  bookingsCount,
  onOpenBookings,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DFD3] bg-[#FAF8F5]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-[#E3B261] shadow-sm transition-transform group-hover:scale-105">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <span className="font-serif-display block text-lg font-semibold tracking-tight text-[#111827]">
              Aurelia Grand
            </span>
            <span className="block text-[10px] font-medium tracking-[0.2em] text-[#7A6B57] uppercase">
              Hotels &amp; Resorts
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-7 text-sm font-medium text-[#4B5563] md:flex">
          <a href="#rooms" className="transition-colors hover:text-[#111827]">
            Rooms &amp; Suites
          </a>
          <a href="#destinations" className="transition-colors hover:text-[#111827]">
            Destinations
          </a>
          <a href="#privileges" className="transition-colors hover:text-[#111827]">
            Guest Privileges
          </a>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div
            className="inline-flex rounded-full border border-[#DFD7C8] bg-white p-0.5 text-xs font-semibold shadow-2xs"
            role="group"
            aria-label="Currency selector"
          >
            <button
              type="button"
              onClick={() => onCurrencyChange("USD")}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                currency === "USD"
                  ? "bg-[#111827] text-white"
                  : "text-[#57606F] hover:text-[#111827]"
              }`}
            >
              USD $
            </button>
            <button
              type="button"
              onClick={() => onCurrencyChange("INR")}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                currency === "INR"
                  ? "bg-[#111827] text-white"
                  : "text-[#57606F] hover:text-[#111827]"
              }`}
            >
              INR ₹
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenBookings}
            className="inline-flex items-center gap-2 rounded-full border border-[#111827] bg-[#111827] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1F2937] sm:px-4 sm:text-sm"
          >
            <CalendarCheck2 className="h-4 w-4 text-[#E3B261]" />
            <span>My Bookings</span>
            {bookingsCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C89D54] px-1.5 text-[11px] font-bold text-[#111827]">
                {bookingsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Subtle promo banner */}
      <div className="border-t border-[#ECE6DA] bg-[#141923] px-4 py-1.5 text-center text-[11px] font-medium text-[#E5DEC9] sm:text-xs">
        <span className="inline-flex items-center gap-1.5">
          <Compass className="h-3.5 w-3.5 text-[#E3B261]" />
          Direct Booking Privilege: Use code{" "}
          <strong className="text-[#F3CE8A]">WELCOME10</strong> for 10% off or{" "}
          <strong className="text-[#F3CE8A]">STAY20</strong> on 3+ nights.
        </span>
      </div>
    </header>
  );
}
