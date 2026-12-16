"use client";

import { useMemo, useState } from "react";
import {
  BedDouble,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Users,
  X,
} from "lucide-react";
import {
  calculateBookingPrice,
  calculateNights,
  formatCurrency,
} from "@/lib/rooms-data";
import { Booking, CurrencyCode, Room } from "@/lib/types";
import { RoomIllustration } from "./RoomIllustration";

interface BookingModalProps {
  room: Room;
  currency: CurrencyCode;
  initialCheckIn: string;
  initialCheckOut: string;
  initialGuests: number;
  onClose: () => void;
  onBookingConfirmed: (booking: Booking) => void;
}

export function BookingModal({
  room,
  currency,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  onClose,
  onBookingConfirmed,
}: BookingModalProps) {
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(Math.min(initialGuests, room.maxGuests));
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [arrivalTime, setArrivalTime] = useState("15:00 (Standard Check-in)");
  const [specialRequests, setSpecialRequests] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const nights = useMemo(
    () => calculateNights(checkIn, checkOut),
    [checkIn, checkOut]
  );

  const { breakdown } = useMemo(
    () => calculateBookingPrice(room.pricePerNightUsd, nights, appliedPromo),
    [room.pricePerNightUsd, nights, appliedPromo]
  );

  const handleApplyPromo = () => {
    const trimmed = promoInput.trim().toUpperCase();
    if (!trimmed) {
      setAppliedPromo("");
      setPromoFeedback(null);
      return;
    }
    const { promoError } = calculateBookingPrice(
      room.pricePerNightUsd,
      Math.max(1, nights),
      trimmed
    );
    if (promoError) {
      setPromoFeedback(promoError);
      setAppliedPromo("");
    } else {
      setAppliedPromo(trimmed);
      setPromoFeedback(`Code ${trimmed} applied!`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (nights < 1) {
      setSubmitError("Check-out date must be at least 1 night after check-in.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: room.id,
          checkIn,
          checkOut,
          guests,
          guestName,
          guestEmail,
          guestPhone,
          arrivalTime,
          specialRequests,
          promoCode: appliedPromo || undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setSubmitError(data.error || "Unable to complete booking.");
        return;
      }

      setConfirmedBooking(data.booking as Booking);
      onBookingConfirmed(data.booking as Booking);
    } catch {
      setSubmitError("Network error while confirming reservation. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRef = async () => {
    if (!confirmedBooking) return;
    try {
      await navigator.clipboard.writeText(confirmedBooking.referenceCode);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Clipboard API may be restricted in some browsers
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Book ${room.name}`}
    >
      <div className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-[#E6DFD3] bg-[#FAF8F5] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="sticky top-4 float-right z-20 mr-4 mt-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#DFD7C8] bg-white/95 text-[#111827] shadow-sm transition hover:bg-[#111827] hover:text-white"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {confirmedBooking ? (
          <div className="p-6 sm:p-10">
            <div className="mx-auto max-w-2xl rounded-3xl border border-[#E6DFD3] bg-white p-6 text-center shadow-sm sm:p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <span className="mt-4 inline-block rounded-full bg-[#FAF8F5] px-3 py-1 text-xs font-semibold tracking-wider text-[#8A6424] uppercase ring-1 ring-[#E6DFD3]">
                Reservation Confirmed
              </span>

              <h2 className="font-serif-display mt-3 text-2xl font-semibold text-[#111827] sm:text-3xl">
                We look forward to welcoming you, {confirmedBooking.guestName}!
              </h2>
              <p className="mt-2 text-sm text-[#57606F]">
                A copy of your itinerary has been prepared for{" "}
                <strong className="text-[#111827]">{confirmedBooking.guestEmail}</strong>.
              </p>

              <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-[#E6DFD3] bg-[#FAF8F5] px-5 py-3">
                <div className="text-left">
                  <div className="text-[10px] font-bold tracking-wider text-[#6B7280] uppercase">
                    Booking Reference
                  </div>
                  <div className="font-mono text-lg font-bold text-[#111827]">
                    {confirmedBooking.referenceCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DFD7C8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#F3EDE2]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedRef ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#EFE9DE] bg-[#FAF8F5] p-4 text-left text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs text-[#6B7280]">Suite</span>
                  <p className="font-semibold text-[#111827]">
                    {confirmedBooking.roomName}
                  </p>
                  <p className="text-xs text-[#57606F]">
                    {confirmedBooking.propertyName} ({confirmedBooking.location})
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#6B7280]">Stay Dates</span>
                  <p className="font-semibold text-[#111827]">
                    {confirmedBooking.checkIn} → {confirmedBooking.checkOut}
                  </p>
                  <p className="text-xs text-[#57606F]">
                    {confirmedBooking.pricing.nights} nights · {confirmedBooking.guests}{" "}
                    {confirmedBooking.guests === 1 ? "guest" : "guests"}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#6B7280]">Check-in Window</span>
                  <p className="font-semibold text-[#111827]">
                    {confirmedBooking.arrivalTime}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#6B7280]">Total Paid / Due at Check-in</span>
                  <p className="text-base font-bold text-[#111827]">
                    {formatCurrency(confirmedBooking.pricing.totalUsd, currency)}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-[#111827] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B8893B]"
                >
                  Back to Rooms
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left column: Room details */}
            <div className="p-6 lg:col-span-6 lg:border-r lg:border-[#E6DFD3] lg:p-8">
              <div className="overflow-hidden rounded-2xl border border-[#E6DFD3]">
                <RoomIllustration theme={room.theme} className="aspect-[16/10] w-full" />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A6424]">
                  <MapPin className="h-3.5 w-3.5" />
                  {room.propertyName} · {room.location}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#111827]">
                  <Star className="h-3.5 w-3.5 fill-[#E3B261] text-[#E3B261]" />
                  {room.rating.toFixed(1)} ({room.reviewCount} reviews)
                </span>
              </div>

              <h2 className="font-serif-display mt-2 text-2xl font-semibold text-[#111827] sm:text-3xl">
                {room.name}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                {room.description}
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5 rounded-2xl border border-[#E6DFD3] bg-white p-3.5 text-xs">
                <div>
                  <span className="flex items-center gap-1 text-[#6B7280]">
                    <Users className="h-3.5 w-3.5 text-[#B8893B]" />
                    Capacity
                  </span>
                  <strong className="mt-0.5 block text-[#111827]">
                    Up to {room.maxGuests} guests
                  </strong>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[#6B7280]">
                    <Maximize2 className="h-3.5 w-3.5 text-[#B8893B]" />
                    Space
                  </span>
                  <strong className="mt-0.5 block text-[#111827]">
                    {room.sizeSqFt} sq ft
                  </strong>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[#6B7280]">
                    <BedDouble className="h-3.5 w-3.5 text-[#B8893B]" />
                    Bedding
                  </span>
                  <strong className="mt-0.5 block text-[#111827]">
                    {room.bedType}
                  </strong>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="text-xs font-bold tracking-wider text-[#6B7280] uppercase">
                  Included Amenities
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {room.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-medium text-[#374151] ring-1 ring-[#EAE3D7]"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#B8893B]" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>

              <blockquote className="mt-5 rounded-2xl border border-[#E6DFD3] bg-white p-4 text-xs leading-relaxed text-[#4B5563]">
                <p className="italic">&ldquo;{room.highlightQuote.text}&rdquo;</p>
                <footer className="mt-2 font-semibold text-[#111827]">
                  — {room.highlightQuote.author}, Verified Guest
                </footer>
              </blockquote>
            </div>

            {/* Right column: Booking form & price summary */}
            <div className="bg-white p-6 lg:col-span-6 lg:p-8">
              <div className="flex items-baseline justify-between border-b border-[#EFE9DE] pb-4">
                <div>
                  <span className="text-xs font-bold tracking-wider text-[#8A6424] uppercase">
                    Reserve Your Stay
                  </span>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold text-[#111827]">
                      {formatCurrency(room.pricePerNightUsd, currency)}
                    </span>
                    <span className="text-xs text-[#6B7280]">/ night</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Instant Confirmation
                </span>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#374151]">
                      Check-in
                    </label>
                    <input
                      type="date"
                      required
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#B8893B] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#374151]">
                      Check-out
                    </label>
                    <input
                      type="date"
                      required
                      min={checkIn}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#B8893B] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#374151]">
                      Guests (max {room.maxGuests})
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#B8893B] focus:bg-white"
                    >
                      {Array.from({ length: room.maxGuests }, (_, i) => i + 1).map(
                        (num) => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? "Guest" : "Guests"}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                {/* Guest info */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#374151]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aarav Sharma"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#B8893B] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#374151]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#B8893B] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#374151]">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#B8893B] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#374151]">
                      Expected Arrival
                    </label>
                    <select
                      value={arrivalTime}
                      onChange={(e) => setArrivalTime(e.target.value)}
                      className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#B8893B] focus:bg-white"
                    >
                      <option>12:00 (Early Check-in Request)</option>
                      <option>15:00 (Standard Check-in)</option>
                      <option>18:00 (Evening Arrival)</option>
                      <option>21:00+ (Late Night Arrival)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#374151]">
                    Special Requests (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="High floor, airport pickup, extra pillows..."
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="w-full rounded-xl border border-[#DFD7C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#B8893B] focus:bg-white"
                  />
                </div>

                {/* Promo code */}
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
                    <Tag className="h-3.5 w-3.5 text-[#B8893B]" />
                    Promo Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Try WELCOME10 or STAY20"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      className="flex-1 rounded-xl border border-[#DFD7C8] bg-[#FAF8F5] px-3 py-2 text-sm uppercase text-[#111827] outline-none focus:border-[#B8893B] focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="rounded-xl border border-[#111827] px-4 py-2 text-xs font-semibold text-[#111827] transition hover:bg-[#111827] hover:text-white"
                    >
                      Apply
                    </button>
                  </div>
                  {promoFeedback && (
                    <p
                      className={`mt-1 text-xs font-medium ${
                        appliedPromo ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      {promoFeedback}
                    </p>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="rounded-2xl border border-[#E6DFD3] bg-[#FAF8F5] p-4 text-sm">
                  <div className="flex justify-between text-[#4B5563]">
                    <span>
                      {formatCurrency(room.pricePerNightUsd, currency)} ×{" "}
                      {Math.max(1, nights)}{" "}
                      {Math.max(1, nights) === 1 ? "night" : "nights"}
                    </span>
                    <span className="font-medium text-[#111827]">
                      {formatCurrency(breakdown.subtotalUsd, currency)}
                    </span>
                  </div>

                  {breakdown.discountUsd > 0 && (
                    <div className="mt-1.5 flex justify-between text-emerald-700">
                      <span>
                        Promo ({breakdown.appliedPromoCode} · {breakdown.discountPercent}% off)
                      </span>
                      <span className="font-medium">
                        -{formatCurrency(breakdown.discountUsd, currency)}
                      </span>
                    </div>
                  )}

                  <div className="mt-1.5 flex justify-between text-[#4B5563]">
                    <span>Taxes &amp; hospitality fees (12%)</span>
                    <span className="font-medium text-[#111827]">
                      {formatCurrency(breakdown.taxesAndFeesUsd, currency)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#E2D9CB] pt-3">
                    <span className="font-semibold text-[#111827]">Total Stay</span>
                    <span className="text-xl font-bold text-[#111827]">
                      {formatCurrency(breakdown.totalUsd, currency)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#6B7280]">
                    {room.cancellationPolicy}
                  </p>
                </div>

                {submitError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || nights < 1}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B8893B] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#9E722B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {submitting
                    ? "Confirming Reservation..."
                    : `Confirm Booking · ${formatCurrency(breakdown.totalUsd, currency)}`}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
