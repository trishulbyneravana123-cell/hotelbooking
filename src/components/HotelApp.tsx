"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  Coffee,
  ConciergeBell,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { calculateNights } from "@/lib/rooms-data";
import {
  Booking,
  CurrencyCode,
  HotelLocation,
  Room,
  RoomCategory,
} from "@/lib/types";
import { BookingModal } from "./BookingModal";
import { HeroSearch } from "./HeroSearch";
import { MyBookingsDrawer } from "./MyBookingsDrawer";
import { Navbar } from "./Navbar";
import { RoomCard } from "./RoomCard";

interface HotelAppProps {
  initialRooms: Room[];
  defaultCheckIn: string;
  defaultCheckOut: string;
}

const STORAGE_KEY = "aurelia_grand_bookings_v1";

const CATEGORIES: Array<RoomCategory | "All"> = [
  "All",
  "Standard",
  "Deluxe",
  "Suite",
  "Villa",
];

const DESTINATIONS: Array<{
  city: HotelLocation;
  property: string;
  tagline: string;
  accent: string;
}> = [
  {
    city: "Bengaluru",
    property: "Aurelia Grand Indiranagar",
    tagline: "Botanical courtyards & skyline business suites",
    accent: "from-[#1E3A2F] to-[#3B6255]",
  },
  {
    city: "Goa",
    property: "Aurelia Sands Candolim",
    tagline: "Oceanfront balconies & private plunge pool villas",
    accent: "from-[#0E4D64] to-[#2B8296]",
  },
  {
    city: "Mumbai",
    property: "Aurelia Harbour Marine Drive",
    tagline: "Art-deco coastal rooms & sea-view penthouses",
    accent: "from-[#24305E] to-[#4A5E9E]",
  },
  {
    city: "Jaipur",
    property: "Aurelia Amer Palace",
    tagline: "Sandstone haveli suites & Aravalli terrace pavilions",
    accent: "from-[#6E2E35] to-[#A6534D]",
  },
];

export function HotelApp({
  initialRooms,
  defaultCheckIn,
  defaultCheckOut,
}: HotelAppProps) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [location, setLocation] = useState<HotelLocation | "All">("All");
  const [category, setCategory] = useState<RoomCategory | "All">("All");
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [guests, setGuests] = useState(2);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recommended");

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isBookingsOpen, setIsBookingsOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Booking[];
        if (Array.isArray(parsed)) {
          setBookings(parsed);
        }
      }
    } catch {
      // Ignore invalid localStorage state
    }
  }, []);

  const persistBookings = (next: Booking[]) => {
    setBookings(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleCheckInChange = (nextCheckIn: string) => {
    setCheckIn(nextCheckIn);
    if (calculateNights(nextCheckIn, checkOut) < 1) {
      const date = new Date(`${nextCheckIn}T00:00:00`);
      if (!Number.isNaN(date.getTime())) {
        date.setDate(date.getDate() + 1);
        setCheckOut(date.toISOString().split("T")[0]);
      }
    }
  };

  const nights = useMemo(
    () => Math.max(1, calculateNights(checkIn, checkOut)),
    [checkIn, checkOut]
  );

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = initialRooms.filter((room) => {
      if (location !== "All" && room.location !== location) return false;
      if (category !== "All" && room.category !== category) return false;
      if (room.maxGuests < guests) return false;
      if (q) {
        const hay = `${room.name} ${room.location} ${room.propertyName} ${room.category} ${room.amenities.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.pricePerNightUsd - b.pricePerNightUsd);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.pricePerNightUsd - a.pricePerNightUsd);
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return [...list].sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    );
  }, [initialRooms, location, category, guests, searchQuery, sortBy]);

  const activeBookingsCount = useMemo(
    () => bookings.filter((b) => b.status === "Confirmed").length,
    [bookings]
  );

  const scrollToRooms = () => {
    document.getElementById("rooms")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setLocation("All");
    setCategory("All");
    setGuests(1);
    setSearchQuery("");
    setSortBy("recommended");
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111827]">
      <Navbar
        currency={currency}
        onCurrencyChange={setCurrency}
        bookingsCount={activeBookingsCount}
        onOpenBookings={() => setIsBookingsOpen(true)}
      />

      <HeroSearch
        location={location}
        onLocationChange={setLocation}
        checkIn={checkIn}
        onCheckInChange={handleCheckInChange}
        checkOut={checkOut}
        onCheckOutChange={setCheckOut}
        guests={guests}
        onGuestsChange={setGuests}
        nights={nights}
        onExploreClick={scrollToRooms}
      />

      {/* Rooms & Suites Catalog */}
      <main id="rooms" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-[#E6DFD3] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold tracking-widest text-[#8A6424] uppercase">
              Accommodations
            </span>
            <h2 className="font-serif-display mt-1 text-2xl font-semibold text-[#111827] sm:text-3xl">
              {location === "All"
                ? "Curated Rooms & Signature Suites"
                : `Stays in ${location}`}
            </h2>
            <p className="mt-1 text-sm text-[#57606F]">
              Showing {filteredRooms.length} of {initialRooms.length} rooms for{" "}
              {guests} {guests === 1 ? "guest" : "guests"} · {nights}{" "}
              {nights === 1 ? "night" : "nights"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="text"
                placeholder="Search suite, amenity..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-[#DFD7C8] bg-white py-2 pr-3 pl-9 text-sm text-[#111827] outline-none focus:border-[#B8893B]"
              />
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-[#DFD7C8] bg-white px-3 py-2 text-sm">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#8A6424]" />
              <select
                aria-label="Sort rooms"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-semibold text-[#111827] outline-none sm:text-sm"
              >
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  category === cat
                    ? "bg-[#111827] text-white shadow-xs"
                    : "border border-[#DFD7C8] bg-white text-[#4B5563] hover:border-[#B8893B] hover:text-[#111827]"
                }`}
              >
                {cat === "All" ? "All Categories" : cat}
              </button>
            ))}
          </div>

          {(location !== "All" ||
            category !== "All" ||
            guests > 1 ||
            searchQuery.trim() !== "") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-[#8A6424] underline-offset-4 hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Rooms Grid */}
        {filteredRooms.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-[#D6CEC0] bg-white p-10 text-center">
            <h3 className="font-serif-display text-xl font-semibold text-[#111827]">
              No matching rooms found
            </h3>
            <p className="mt-2 text-sm text-[#57606F]">
              Try adjusting your destination, guest count, or search keywords.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 rounded-xl bg-[#111827] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B8893B]"
            >
              Show All Rooms
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                currency={currency}
                nights={nights}
                onSelectRoom={setSelectedRoom}
              />
            ))}
          </div>
        )}

        {/* Destinations Spotlight */}
        <section id="destinations" className="mt-20">
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-widest text-[#8A6424] uppercase">
              Our Properties
            </span>
            <h2 className="font-serif-display mt-1 text-2xl font-semibold text-[#111827] sm:text-3xl">
              Four Distinctive Destinations
            </h2>
            <p className="mt-2 text-sm text-[#57606F]">
              Click any destination below to browse its available rooms and suites.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DESTINATIONS.map((dest) => (
              <button
                key={dest.city}
                type="button"
                onClick={() => {
                  setLocation(dest.city);
                  scrollToRooms();
                }}
                className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${dest.accent} p-6 text-left text-white shadow-sm transition-transform hover:-translate-y-1`}
              >
                <span className="text-[11px] font-bold tracking-widest text-[#F3CE8A] uppercase">
                  {dest.city}
                </span>
                <h3 className="font-serif-display mt-1.5 text-lg font-semibold">
                  {dest.property}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/85">
                  {dest.tagline}
                </p>
                <span className="mt-4 inline-block text-xs font-semibold text-[#F3CE8A] group-hover:underline">
                  Explore stays →
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Direct Booking Privileges */}
        <section
          id="privileges"
          className="mt-20 rounded-3xl border border-[#E6DFD3] bg-white p-6 sm:p-10"
        >
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-widest text-[#8A6424] uppercase">
              Direct Booking Guarantee
            </span>
            <h2 className="font-serif-display mt-1 text-2xl font-semibold text-[#111827] sm:text-3xl">
              Every direct stay includes signature privileges
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-[#FAF8F5] p-5 ring-1 ring-[#ECE6DA]">
              <Coffee className="h-6 w-6 text-[#B8893B]" />
              <h3 className="mt-3 font-semibold text-[#111827]">
                Artisan Breakfast
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57606F]">
                Fresh regional and continental breakfast for all registered guests
                at no extra charge.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF8F5] p-5 ring-1 ring-[#ECE6DA]">
              <ShieldCheck className="h-6 w-6 text-[#B8893B]" />
              <h3 className="mt-3 font-semibold text-[#111827]">
                Flexible Cancellation
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57606F]">
                Modify or cancel directly from My Bookings with zero hidden
                penalties within the free window.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF8F5] p-5 ring-1 ring-[#ECE6DA]">
              <Award className="h-6 w-6 text-[#B8893B]" />
              <h3 className="mt-3 font-semibold text-[#111827]">
                Member Promo Codes
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57606F]">
                Apply WELCOME10, LUXURY15, or STAY20 at checkout for instant
                tiered savings.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF8F5] p-5 ring-1 ring-[#ECE6DA]">
              <ConciergeBell className="h-6 w-6 text-[#B8893B]" />
              <h3 className="mt-3 font-semibold text-[#111827]">
                24/7 Personal Concierge
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57606F]">
                Pre-arrival airport transfers, dining reservations, and bespoke
                local experiences.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-[#E6DFD3] bg-[#141923] text-[#CBD5E1]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C89D54] text-[#111827]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="font-serif-display text-base font-semibold text-white">
                Aurelia Grand Hotels &amp; Resorts
              </p>
              <p className="text-xs text-[#94A3B8]">
                Bengaluru · Goa · Mumbai · Jaipur
              </p>
            </div>
          </div>

          <p className="text-xs text-[#94A3B8]">
            © {new Date().getFullYear()} Aurelia Grand Hospitality. Instant online
            reservations.
          </p>
        </div>
      </footer>

      {selectedRoom && (
        <BookingModal
          room={selectedRoom}
          currency={currency}
          initialCheckIn={checkIn}
          initialCheckOut={checkOut}
          initialGuests={guests}
          onClose={() => setSelectedRoom(null)}
          onBookingConfirmed={(newBooking) => {
            persistBookings([newBooking, ...bookings]);
          }}
        />
      )}

      <MyBookingsDrawer
        isOpen={isBookingsOpen}
        bookings={bookings}
        currency={currency}
        onClose={() => setIsBookingsOpen(false)}
        onCancelBooking={(bookingId) => {
          const updated = bookings.map((b) =>
            b.id === bookingId ? { ...b, status: "Cancelled" as const } : b
          );
          persistBookings(updated);
        }}
        onRemoveBooking={(bookingId) => {
          persistBookings(bookings.filter((b) => b.id !== bookingId));
        }}
      />
    </div>
  );
}
