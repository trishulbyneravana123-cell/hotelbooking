import { NextRequest, NextResponse } from "next/server";
import { ROOMS } from "@/lib/rooms-data";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const location = searchParams.get("location") || "All";
  const category = searchParams.get("category") || "All";
  const guests = Number(searchParams.get("guests") || "1");
  const maxPrice = Number(searchParams.get("maxPrice") || "1000");
  const search = (searchParams.get("search") || "").trim().toLowerCase();
  const sort = searchParams.get("sort") || "recommended";

  let filtered = ROOMS.filter((room) => {
    if (location !== "All" && room.location !== location) return false;
    if (category !== "All" && room.category !== category) return false;
    if (Number.isFinite(guests) && room.maxGuests < guests) return false;
    if (Number.isFinite(maxPrice) && room.pricePerNightUsd > maxPrice) return false;
    if (search) {
      const haystack = `${room.name} ${room.location} ${room.propertyName} ${room.category} ${room.amenities.join(" ")}`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });

  if (sort === "price-asc") {
    filtered = [...filtered].sort((a, b) => a.pricePerNightUsd - b.pricePerNightUsd);
  } else if (sort === "price-desc") {
    filtered = [...filtered].sort((a, b) => b.pricePerNightUsd - a.pricePerNightUsd);
  } else if (sort === "rating") {
    filtered = [...filtered].sort((a, b) => b.rating - a.rating);
  } else {
    filtered = [...filtered].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }

  return NextResponse.json({
    rooms: filtered,
    total: filtered.length,
  });
}
