import { NextResponse } from "next/server";
import { ROOMS } from "@/lib/rooms-data";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "aurelia-grand-hotel-booking",
    roomCount: ROOMS.length,
    timestamp: new Date().toISOString(),
  });
}
