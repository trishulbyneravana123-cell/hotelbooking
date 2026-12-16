export type CurrencyCode = "USD" | "INR";

export type RoomCategory = "Standard" | "Deluxe" | "Suite" | "Villa";

export type HotelLocation = "Bengaluru" | "Goa" | "Mumbai" | "Jaipur";

export type IllustrationTheme =
  | "courtyard"
  | "skyline"
  | "ocean"
  | "villa"
  | "marine"
  | "penthouse"
  | "haveli"
  | "pavilion";

export interface Room {
  id: string;
  slug: string;
  name: string;
  location: HotelLocation;
  propertyName: string;
  category: RoomCategory;
  pricePerNightUsd: number;
  maxGuests: number;
  sizeSqFt: number;
  bedType: string;
  floor: string;
  rating: number;
  reviewCount: number;
  breakfastIncluded: boolean;
  cancellationPolicy: string;
  shortDescription: string;
  description: string;
  amenities: string[];
  highlightQuote: {
    author: string;
    text: string;
  };
  theme: IllustrationTheme;
  featured?: boolean;
}

export interface PriceBreakdown {
  nights: number;
  nightlyRateUsd: number;
  subtotalUsd: number;
  discountPercent: number;
  discountUsd: number;
  taxesAndFeesUsd: number;
  totalUsd: number;
  appliedPromoCode: string | null;
}

export interface BookingRequest {
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  arrivalTime?: string;
  specialRequests?: string;
  promoCode?: string;
}

export interface Booking {
  id: string;
  referenceCode: string;
  roomId: string;
  roomName: string;
  propertyName: string;
  location: HotelLocation;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  arrivalTime: string;
  specialRequests: string;
  pricing: PriceBreakdown;
  status: "Confirmed" | "Cancelled";
  createdAt: string;
}
