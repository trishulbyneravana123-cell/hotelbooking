"use client";

import { CalendarDays, MapPin, Trash2, Users, X } from "lucide-react";
import { formatCurrency } from "@/lib/rooms-data";
import { Booking, CurrencyCode } from "@/lib/types";

interface MyBookingsDrawerProps {
  isOpen: boolean;
  bookings: Booking[];
  currency: CurrencyCode;
  onClose: () => void;
  onCancelBooking: (bookingId: string) => void;
  onRemoveBooking: (bookingId: string) => void;
}

export function MyBookingsDrawer({
  isOpen,
  bookings,
  currency,
  onClose,
  onCancelBooking,
  onRemoveBooking,
}: MyBookingsDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="My Bookings"
    >
      <div className="flex h-full w-full max-w-lg flex-col bg-[#FAF8F5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E6DFD3] bg-white px-6 py-4">
          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[#111827]">
              My Reservations
            </h2>
            <p className="text-xs text-[#6B7280]">
              Manage your confirmed and past Aurelia Grand stays
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DFD3] bg-[#FAF8F5] text-[#111827] hover:bg-[#111827] hover:text-white"
            aria-label="Close bookings drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D6CEC0] bg-white p-8 text-center">
              <CalendarDays className="mx-auto h-10 w-10 text-[#C89D54]" />
              <h3 className="font-serif-display mt-3 text-lg font-semibold text-[#111827]">
                No reservations yet
              </h3>
              <p className="mt-1.5 text-sm text-[#57606F]">
                Select any room or suite to preview your stay breakdown and confirm
                an instant reservation.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-xl bg-[#111827] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B8893B]"
              >
                Explore Rooms
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="rounded-2xl border border-[#E6DFD3] bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#8A6424]">
                        {booking.referenceCode}
                      </span>
                      <h3 className="font-serif-display mt-0.5 text-lg font-semibold text-[#111827]">
                        {booking.roomName}
                      </h3>
                      <p className="flex items-center gap-1 text-xs text-[#57606F]">
                        <MapPin className="h-3 w-3 text-[#B8893B]" />
                        {booking.propertyName} · {booking.location}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        booking.status === "Confirmed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-zinc-100 text-zinc-600 line-through"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#FAF8F5] p-3 text-xs">
                    <div>
                      <span className="text-[#6B7280]">Dates</span>
                      <p className="font-semibold text-[#111827]">
                        {booking.checkIn} → {booking.checkOut}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#6B7280]">Guests &amp; Nights</span>
                      <p className="flex items-center gap-1 font-semibold text-[#111827]">
                        <Users className="h-3 w-3 text-[#B8893B]" />
                        {booking.guests} guests · {booking.pricing.nights} nights
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#F0EAE0] pt-3">
                    <div>
                      <span className="text-[11px] text-[#6B7280]">Total Stay</span>
                      <p className="text-base font-bold text-[#111827]">
                        {formatCurrency(booking.pricing.totalUsd, currency)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {booking.status === "Confirmed" ? (
                        <button
                          type="button"
                          onClick={() => onCancelBooking(booking.id)}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                        >
                          Cancel Stay
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onRemoveBooking(booking.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E6DFD3] px-3 py-1.5 text-xs font-medium text-[#57606F] hover:bg-[#FAF8F5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
