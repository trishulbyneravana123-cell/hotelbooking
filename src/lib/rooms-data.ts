import { CurrencyCode, PriceBreakdown, Room } from "./types";

export const USD_TO_INR_RATE = 84;
export const TAX_RATE = 0.12;

export const PROMO_CODES: Record<
  string,
  { discountPercent: number; minNights: number; label: string }
> = {
  WELCOME10: {
    discountPercent: 10,
    minNights: 1,
    label: "10% Welcome Privilege",
  },
  STAY20: {
    discountPercent: 20,
    minNights: 3,
    label: "20% Extended Stay (3+ nights)",
  },
  LUXURY15: {
    discountPercent: 15,
    minNights: 2,
    label: "15% Signature Escape (2+ nights)",
  },
};

export const ROOMS: Room[] = [
  {
    id: "room-blr-courtyard",
    slug: "superior-courtyard-king",
    name: "Superior Courtyard King",
    location: "Bengaluru",
    propertyName: "Aurelia Grand Indiranagar",
    category: "Standard",
    pricePerNightUsd: 95,
    maxGuests: 2,
    sizeSqFt: 360,
    bedType: "1 King Bed",
    floor: "3rd Floor",
    rating: 4.8,
    reviewCount: 142,
    breakfastIncluded: true,
    cancellationPolicy: "Free cancellation up to 24 hours before check-in",
    shortDescription:
      "Calm botanical courtyard views with handcrafted teak accents and ergonomic workspace.",
    description:
      "Designed as a quiet sanctuary in the heart of Indiranagar, the Superior Courtyard King blends warm teak joinery, organic cotton linens, a rain shower, and high-speed fiber Wi-Fi overlooking our landscaped central atrium.",
    amenities: [
      "Free Wi-Fi",
      "Breakfast Included",
      "Rain Shower",
      "Workspace",
      "Artisan Coffee Bar",
      "24/7 Concierge",
    ],
    highlightQuote: {
      author: "Ananya R.",
      text: "Whisper-quiet room, effortless check-in, and the morning filter coffee was unforgettable.",
    },
    theme: "courtyard",
  },
  {
    id: "room-blr-skyline",
    slug: "executive-skyline-deluxe",
    name: "Executive Skyline Deluxe",
    location: "Bengaluru",
    propertyName: "Aurelia Grand Indiranagar",
    category: "Deluxe",
    pricePerNightUsd: 138,
    maxGuests: 3,
    sizeSqFt: 480,
    bedType: "1 King Bed + Daybed",
    floor: "11th Floor",
    rating: 4.9,
    reviewCount: 198,
    breakfastIncluded: true,
    cancellationPolicy: "Free cancellation up to 24 hours before check-in",
    shortDescription:
      "Floor-to-ceiling city canopy views, executive lounge access, and soaking tub.",
    description:
      "Elevated on our upper floors, the Executive Skyline Deluxe offers panoramic views over Bengaluru's tree-lined boulevards, complimentary evening lounge refreshments, a deep soaking tub, and acoustic glazing.",
    amenities: [
      "Free Wi-Fi",
      "Breakfast Included",
      "City View",
      "Lounge Access",
      "Soaking Tub",
      "Workspace",
    ],
    highlightQuote: {
      author: "Vikram M.",
      text: "Ideal for business trips — fast Wi-Fi, great desk setup, and sunset views from the 11th floor.",
    },
    theme: "skyline",
    featured: true,
  },
  {
    id: "room-goa-ocean",
    slug: "oceanfront-horizon-suite",
    name: "Oceanfront Horizon Suite",
    location: "Goa",
    propertyName: "Aurelia Sands Candolim",
    category: "Suite",
    pricePerNightUsd: 225,
    maxGuests: 3,
    sizeSqFt: 690,
    bedType: "1 Canopy King Bed",
    floor: "4th Floor",
    rating: 4.9,
    reviewCount: 264,
    breakfastIncluded: true,
    cancellationPolicy: "Free cancellation up to 48 hours before check-in",
    shortDescription:
      "Private wraparound sea balcony overlooking the Arabian Sea with coastal dining perks.",
    description:
      "Wake up to the sound of gentle surf in the Oceanfront Horizon Suite. Features a separate sunlit living salon, louvered teak balcony doors, outdoor lounge seating, and direct private beach access.",
    amenities: [
      "Ocean View",
      "Infinity Pool",
      "Breakfast Included",
      "Private Balcony",
      "Spa Access",
      "Free Wi-Fi",
    ],
    highlightQuote: {
      author: "Meera & Kabir",
      text: "Watching the sunset from our suite balcony felt like having the entire coastline to ourselves.",
    },
    theme: "ocean",
    featured: true,
  },
  {
    id: "room-goa-villa",
    slug: "palm-grove-pool-villa",
    name: "Palm Grove Pool Villa",
    location: "Goa",
    propertyName: "Aurelia Sands Candolim",
    category: "Villa",
    pricePerNightUsd: 355,
    maxGuests: 4,
    sizeSqFt: 1250,
    bedType: "2 King Bedrooms",
    floor: "Garden Level",
    rating: 5.0,
    reviewCount: 91,
    breakfastIncluded: true,
    cancellationPolicy: "Free cancellation up to 72 hours before check-in",
    shortDescription:
      "Secluded tropical villa with heated private plunge pool, cabana, and butler service.",
    description:
      "Surrounded by swaying coconut palms, this standalone two-bedroom sanctuary offers a private temperature-controlled plunge pool, outdoor rain shower, shaded dining pavilion, and dedicated villa host.",
    amenities: [
      "Private Pool",
      "Butler Service",
      "Breakfast Included",
      "Spa Access",
      "Airport Transfer",
      "Free Wi-Fi",
    ],
    highlightQuote: {
      author: "Rohan S.",
      text: "The private plunge pool and morning floating breakfast made our anniversary truly special.",
    },
    theme: "villa",
    featured: true,
  },
  {
    id: "room-bom-marine",
    slug: "marine-bay-heritage-room",
    name: "Marine Bay Heritage Room",
    location: "Mumbai",
    propertyName: "Aurelia Harbour Marine Drive",
    category: "Deluxe",
    pricePerNightUsd: 165,
    maxGuests: 2,
    sizeSqFt: 450,
    bedType: "1 King Bed",
    floor: "6th Floor",
    rating: 4.8,
    reviewCount: 176,
    breakfastIncluded: true,
    cancellationPolicy: "Free cancellation up to 24 hours before check-in",
    shortDescription:
      "Art-deco inspired coastal room steps from the Queen's Necklace promenade.",
    description:
      "Paying homage to Mumbai's iconic Art Deco architecture, this room features terrazzo inlays, brass fixtures, blackout drapery, and curated local art just moments from South Mumbai's cultural district.",
    amenities: [
      "Ocean View",
      "Free Wi-Fi",
      "Breakfast Included",
      "Fitness Studio",
      "Workspace",
      "24/7 Concierge",
    ],
    highlightQuote: {
      author: "Neha D.",
      text: "Immaculate Art Deco details and an unbeatable location along Marine Drive.",
    },
    theme: "marine",
  },
  {
    id: "room-bom-penthouse",
    slug: "imperial-sea-view-penthouse",
    name: "Imperial Sea-View Penthouse",
    location: "Mumbai",
    propertyName: "Aurelia Harbour Marine Drive",
    category: "Suite",
    pricePerNightUsd: 420,
    maxGuests: 4,
    sizeSqFt: 1400,
    bedType: "2 King Beds + Living Salon",
    floor: "18th Penthouse",
    rating: 4.9,
    reviewCount: 68,
    breakfastIncluded: true,
    cancellationPolicy: "Free cancellation up to 72 hours before check-in",
    shortDescription:
      "Sweeping 270-degree harbour panorama with private terrace dining and chauffeur service.",
    description:
      "Crowning the 18th floor, the Imperial Penthouse commands dramatic views across the Arabian Sea and Mumbai skyline, complete with a marble dining gallery, private bar, and complimentary airport chauffeur.",
    amenities: [
      "Ocean View",
      "Private Terrace",
      "Butler Service",
      "Airport Transfer",
      "Spa Access",
      "Breakfast Included",
    ],
    highlightQuote: {
      author: "Siddharth K.",
      text: "World-class hospitality. The 270-degree skyline view at night is extraordinary.",
    },
    theme: "penthouse",
  },
  {
    id: "room-jpr-haveli",
    slug: "royal-courtyard-haveli-suite",
    name: "Royal Courtyard Haveli Suite",
    location: "Jaipur",
    propertyName: "Aurelia Amer Palace",
    category: "Suite",
    pricePerNightUsd: 245,
    maxGuests: 3,
    sizeSqFt: 760,
    bedType: "1 Four-Poster King",
    floor: "2nd Floor",
    rating: 4.9,
    reviewCount: 154,
    breakfastIncluded: true,
    cancellationPolicy: "Free cancellation up to 48 hours before check-in",
    shortDescription:
      "Sandstone jharokha arches, hand-painted frescoes, and serene reflecting pool views.",
    description:
      "Crafted by Rajasthani artisans, the Royal Courtyard Haveli Suite pairs carved sandstone arches and brass lanterns with modern climate comfort, a sunlit window alcove, and courtyard high tea.",
    amenities: [
      "Courtyard View",
      "Infinity Pool",
      "Breakfast Included",
      "Spa Access",
      "Cultural Concierge",
      "Free Wi-Fi",
    ],
    highlightQuote: {
      author: "Elena P.",
      text: "Feels like stepping into a living palace with every modern luxury seamlessly tucked in.",
    },
    theme: "haveli",
    featured: true,
  },
  {
    id: "room-jpr-pavilion",
    slug: "maharaja-terrace-pavilion",
    name: "Maharaja Terrace Pavilion",
    location: "Jaipur",
    propertyName: "Aurelia Amer Palace",
    category: "Villa",
    pricePerNightUsd: 385,
    maxGuests: 4,
    sizeSqFt: 1320,
    bedType: "2 King Bedrooms",
    floor: "Private Wing",
    rating: 5.0,
    reviewCount: 57,
    breakfastIncluded: true,
    cancellationPolicy: "Free cancellation up to 72 hours before check-in",
    shortDescription:
      "Private rooftop plunge pavilion overlooking the Aravalli hills and palace gardens.",
    description:
      "An expansive private wing featuring marble colonnades, a heated rooftop plunge pool, private fire-lit terrace for starlit Rajasthani dinners, and personalized wellness rituals.",
    amenities: [
      "Private Pool",
      "Private Terrace",
      "Butler Service",
      "Spa Access",
      "Breakfast Included",
      "Airport Transfer",
    ],
    highlightQuote: {
      author: "Arjun & Priya",
      text: "Dining under the stars overlooking the Aravalli hills was the highlight of our trip.",
    },
    theme: "pavilion",
  },
];

export function formatCurrency(amountUsd: number, currency: CurrencyCode): string {
  if (currency === "INR") {
    const inr = Math.round(amountUsd * USD_TO_INR_RATE);
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(inr);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Math.round(amountUsd));
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0;
  }
  const diffMs = end.getTime() - start.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

export function calculateBookingPrice(
  nightlyRateUsd: number,
  nights: number,
  promoCodeRaw?: string
): { breakdown: PriceBreakdown; promoError?: string } {
  const safeNights = Math.max(1, nights);
  const subtotalUsd = nightlyRateUsd * safeNights;
  const normalizedCode = promoCodeRaw?.trim().toUpperCase() || "";

  let discountPercent = 0;
  let appliedPromoCode: string | null = null;
  let promoError: string | undefined;

  if (normalizedCode) {
    const promo = PROMO_CODES[normalizedCode];
    if (!promo) {
      promoError = "Invalid code. Try WELCOME10, LUXURY15, or STAY20.";
    } else if (safeNights < promo.minNights) {
      promoError = `${normalizedCode} requires a stay of at least ${promo.minNights} nights.`;
    } else {
      discountPercent = promo.discountPercent;
      appliedPromoCode = normalizedCode;
    }
  }

  const discountUsd = Math.round((subtotalUsd * discountPercent) / 100);
  const taxableAmount = subtotalUsd - discountUsd;
  const taxesAndFeesUsd = Math.round(taxableAmount * TAX_RATE);
  const totalUsd = taxableAmount + taxesAndFeesUsd;

  return {
    breakdown: {
      nights: safeNights,
      nightlyRateUsd,
      subtotalUsd,
      discountPercent,
      discountUsd,
      taxesAndFeesUsd,
      totalUsd,
      appliedPromoCode,
    },
    promoError,
  };
}
