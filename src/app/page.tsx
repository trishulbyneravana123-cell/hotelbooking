import { HotelApp } from "@/components/HotelApp";
import { ROOMS } from "@/lib/rooms-data";

function getDefaultDates() {
  const checkIn = new Date();
  checkIn.setDate(checkIn.getDate() + 1);
  const checkOut = new Date(checkIn);
  checkOut.setDate(checkOut.getDate() + 2);

  return {
    defaultCheckIn: checkIn.toISOString().split("T")[0],
    defaultCheckOut: checkOut.toISOString().split("T")[0],
  };
}

export default function HomePage() {
  const { defaultCheckIn, defaultCheckOut } = getDefaultDates();

  return (
    <HotelApp
      initialRooms={ROOMS}
      defaultCheckIn={defaultCheckIn}
      defaultCheckOut={defaultCheckOut}
    />
  );
}
