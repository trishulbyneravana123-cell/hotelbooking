"use client";

import { Calendar, MapPin, Search, Users } from "lucide-react";
import { HotelLocation } from "@/lib/types";

interface HeroSearchProps {
  location: HotelLocation | "All";
  onLocationChange: (loc: HotelLocation | "All") => void;
  checkIn: string;
  onCheckInChange: (date: string) => void;
  checkOut: string;
  onCheckOutChange: (date: string) => void;
  guests: number;
  onGuestsChange: (guests: number) => void;
  nights: number;
  onExploreClick: () => void;
}

const LOCATIONS: Array<HotelLocation | "All"> = [
  "All",
  "Bengaluru",
  "Goa",
  "Mumbai",
  "Jaipur",
];

export function HeroSearch({
  location,
  onLocationChange,
  checkIn,
  onCheckInChange,
  checkOut,
  onCheckOutChange,
  guests,
  onGuestsChange,
  nights,
  onExploreClick,
}: HeroSearchProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#E6DFD3] bg-gradient-to-b from-[#111827] via-[#182235] to-[#232F44] text-white"
    >
      {/* Decorative subtle radial glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[760px] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(227,178,97,0.75) 0%, rgba(17,24,39,0) 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E3B261]/35 bg-[#E3B261]/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F3CE8A] uppercase">
            Curated Boutique Stays Across India
          </span>
          <h1 className="font-serif-display mt-4 text-3xl leading-tight font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
            Timeless hospitality, tailored to every journey.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
            Reserve architectural suites, sunlit coastal villas, and heritage palace
            rooms with instant confirmation, transparent pricing, and flexible
            cancellation.
          </p>
        </div>

        {/* Search & Date Bar */}
        <div className="mt-8 rounded-2xl border border-white/15 bg-white p-3 text-[#111827] shadow-2xl sm:p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            {/* Destination */}
            <div className="lg:col-span-3">
              <label
                htmlFor="hero-location"
                className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#6B7280] uppercase"
              >
                <MapPin className="h-3.5 w-3.5 text-[#B8893B]" />
                Destination
              </label>
              <select
                id="hero-location"
                value={location}
                onChange={(e) =>
                  onLocationChange(e.target.value as HotelLocation | "All")
                }
                className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF8F5] px-3 py-2.5 text-sm font-medium text-[#111827] outline-none transition focus:border-[#B8893B] focus:bg-white"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === "All" ? "All Destinations (4 Cities)" : loc}
                  </option>
                ))}
              </select>
            </div>

            {/* Check-in */}
            <div className="lg:col-span-3">
              <label
                htmlFor="hero-checkin"
                className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#6B7280] uppercase"
              >
                <Calendar className="h-3.5 w-3.5 text-[#B8893B]" />
                Check-in
              </label>
              <input
                id="hero-checkin"
                type="date"
                value={checkIn}
                onChange={(e) => onCheckInChange(e.target.value)}
                className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF8F5] px-3 py-2.5 text-sm font-medium text-[#111827] outline-none transition focus:border-[#B8893B] focus:bg-white"
              />
            </div>

            {/* Check-out */}
            <div className="lg:col-span-3">
              <label
                htmlFor="hero-checkout"
                className="mb-1.5 flex items-center justify-between text-[11px] font-bold tracking-wider text-[#6B7280] uppercase"
              >
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#B8893B]" />
                  Check-out
                </span>
                <span className="rounded bg-[#F3EDE2] px-1.5 py-0.5 text-[10px] font-semibold text-[#8A6424] normal-case">
                  {nights} {nights === 1 ? "night" : "nights"}
                </span>
              </label>
              <input
                id="hero-checkout"
                type="date"
                value={checkOut}
                min={checkIn}
                onChange={(e) => onCheckOutChange(e.target.value)}
                className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF8F5] px-3 py-2.5 text-sm font-medium text-[#111827] outline-none transition focus:border-[#B8893B] focus:bg-white"
              />
            </div>

            {/* Guests + Search CTA */}
            <div className="flex gap-2.5 lg:col-span-3">
              <div className="w-28 shrink-0">
                <label
                  htmlFor="hero-guests"
                  className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#6B7280] uppercase"
                >
                  <Users className="h-3.5 w-3.5 text-[#B8893B]" />
                  Guests
                </label>
                <select
                  id="hero-guests"
                  value={guests}
                  onChange={(e) => onGuestsChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E2D9CB] bg-[#FAF8F5] px-2.5 py-2.5 text-sm font-medium text-[#111827] outline-none transition focus:border-[#B8893B] focus:bg-white"
                >
                  {[1, 2, 3, 4].map((count) => (
                    <option key={count} value={count}>
                      {count} {count === 1 ? "Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={onExploreClick}
                className="mt-auto inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#B8893B] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9E722B]"
              >
                <Search className="h-4 w-4" />
                <span>Find Rooms</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-[#CBD5E1] sm:text-sm">
          <span>
            <strong className="font-semibold text-white">4 Iconic Cities</strong> ·
            Bengaluru, Goa, Mumbai &amp; Jaipur
          </span>
          <span>
            <strong className="font-semibold text-white">4.9 / 5 Average Rating</strong>{" "}
            from 1,000+ verified stays
          </span>
          <span>
            <strong className="font-semibold text-white">Complimentary Breakfast</strong>{" "}
            included on every direct booking
          </span>
        </div>
      </div>
    </section>
  );
}
