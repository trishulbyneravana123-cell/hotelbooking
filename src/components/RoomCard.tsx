"use client";

import { BedDouble, Check, MapPin, Maximize2, Star, Users } from "lucide-react";
import { formatCurrency } from "@/lib/rooms-data";
import { CurrencyCode, Room } from "@/lib/types";
import { RoomIllustration } from "./RoomIllustration";

interface RoomCardProps {
  room: Room;
  currency: CurrencyCode;
  nights: number;
  onSelectRoom: (room: Room) => void;
}

export function RoomCard({
  room,
  currency,
  nights,
  onSelectRoom,
}: RoomCardProps) {
  const stayEstimateUsd = room.pricePerNightUsd * Math.max(1, nights);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C89D54]/60 hover:shadow-lg">
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <RoomIllustration
          theme={room.theme}
          className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="rounded-full bg-[#111827]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {room.category}
          </span>
          {room.featured && (
            <span className="rounded-full bg-[#C89D54] px-2.5 py-1 text-[11px] font-bold text-[#111827]">
              Guest Favorite
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#111827] shadow-sm backdrop-blur-sm">
          <Star className="h-3.5 w-3.5 fill-[#E3B261] text-[#E3B261]" />
          <span>{room.rating.toFixed(1)}</span>
          <span className="font-normal text-[#6B7280]">({room.reviewCount})</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#8A6424]">
          <MapPin className="h-3.5 w-3.5" />
          <span>
            {room.location} · {room.propertyName}
          </span>
        </div>

        <h3 className="font-serif-display mt-1.5 text-xl font-semibold text-[#111827]">
          {room.name}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#57606F]">
          {room.shortDescription}
        </p>

        {/* Key Specs */}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-y border-[#F0EAE0] py-2.5 text-xs text-[#4B5563]">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-[#9CA3AF]" />
            Up to {room.maxGuests} guests
          </span>
          <span className="inline-flex items-center gap-1">
            <Maximize2 className="h-3.5 w-3.5 text-[#9CA3AF]" />
            {room.sizeSqFt} sq ft
          </span>
          <span className="inline-flex items-center gap-1">
            <BedDouble className="h-3.5 w-3.5 text-[#9CA3AF]" />
            {room.bedType}
          </span>
        </div>

        {/* Top amenities */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {room.amenities.slice(0, 3).map((amenity) => (
            <span
              key={amenity}
              className="inline-flex items-center gap-1 rounded-md bg-[#FAF8F5] px-2 py-1 text-[11px] font-medium text-[#4B5563] ring-1 ring-[#EAE3D7]"
            >
              <Check className="h-3 w-3 text-[#B8893B]" />
              {amenity}
            </span>
          ))}
        </div>

        {/* Price + Action */}
        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-[#111827]">
                {formatCurrency(room.pricePerNightUsd, currency)}
              </span>
              <span className="text-xs text-[#6B7280]">/ night</span>
            </div>
            <p className="text-[11px] text-[#6B7280]">
              {formatCurrency(stayEstimateUsd, currency)} total for {nights}{" "}
              {nights === 1 ? "night" : "nights"} (excl. tax)
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectRoom(room)}
            className="rounded-xl bg-[#111827] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#B8893B] sm:text-sm"
          >
            View &amp; Book
          </button>
        </div>
      </div>
    </article>
  );
}
