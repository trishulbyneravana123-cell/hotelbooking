import { NextRequest, NextResponse } from "next/server";
import { calculateBookingPrice, calculateNights, ROOMS } from "@/lib/rooms-data";
import { Booking, BookingRequest } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<BookingRequest>;

    const room = ROOMS.find((r) => r.id === body.roomId);
    if (!room) {
      return NextResponse.json(
        { error: "Selected room was not found." },
        { status: 404 }
      );
    }

    const checkIn = body.checkIn?.trim() || "";
    const checkOut = body.checkOut?.trim() || "";
    const nights = calculateNights(checkIn, checkOut);
    if (nights < 1) {
      return NextResponse.json(
        { error: "Check-out date must be at least 1 night after check-in." },
        { status: 400 }
      );
    }

    const guests = Number(body.guests || 1);
    if (!Number.isInteger(guests) || guests < 1 || guests > room.maxGuests) {
      return NextResponse.json(
        {
          error: `${room.name} accommodates between 1 and ${room.maxGuests} guests.`,
        },
        { status: 400 }
      );
    }

    const guestName = body.guestName?.trim() || "";
    const guestEmail = body.guestEmail?.trim() || "";
    const guestPhone = body.guestPhone?.trim() || "";

    if (guestName.length < 2) {
      return NextResponse.json(
        { error: "Please enter the primary guest's full name." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address for confirmation." },
        { status: 400 }
      );
    }
    if (guestPhone.replace(/\D/g, "").length < 7) {
      return NextResponse.json(
        { error: "Please enter a valid contact phone number." },
        { status: 400 }
      );
    }

    const { breakdown, promoError } = calculateBookingPrice(
      room.pricePerNightUsd,
      nights,
      body.promoCode
    );

    if (body.promoCode?.trim() && promoError) {
      return NextResponse.json({ error: promoError }, { status: 400 });
    }

    const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const booking: Booking = {
      id: `bk_${Date.now()}_${randomCode.toLowerCase()}`,
      referenceCode: `AG-${randomCode}`,
      roomId: room.id,
      roomName: room.name,
      propertyName: room.propertyName,
      location: room.location,
      checkIn,
      checkOut,
      guests,
      guestName,
      guestEmail,
      guestPhone,
      arrivalTime: body.arrivalTime?.trim() || "15:00 (Standard Check-in)",
      specialRequests: body.specialRequests?.trim() || "",
      pricing: breakdown,
      status: "Confirmed",
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({ booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid booking request payload." },
      { status: 400 }
    );
  }
}
