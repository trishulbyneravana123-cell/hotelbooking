const HOTELS = [
  {
    id: 1,
    name: "StayEase Grand Gardenia",
    city: "Bengaluru",
    address: "12 Residency Botanical Boulevard, Indiranagar, Bengaluru 560038",
    starRating: 5,
    featured: true,
    imageUrl: "/images/hotel-bengaluru.jpg",
    gallery: ["/images/hotel-bengaluru.jpg", "/images/room-deluxe.jpg", "/images/room-suite.jpg"],
    facilities: ["Free Wi-Fi", "Infinity Pool", "Breakfast Included", "Spa & Wellness", "Airport Shuttle", "Workspace", "Gym"],
    description: "An architectural sanctuary surrounded by lush tropical courtyards in the heart of Bengaluru. Designed for both executive travelers and weekend escapes, featuring farm-to-table dining and tranquil reflection pools.",
    rooms: [
      { id: 101, roomNumber: "101", roomType: "Deluxe Courtyard King", pricePerNight: 6200, maxGuests: 2, totalUnits: 4, bedType: "1 King Bed", sizeSqFt: 390, facilities: ["Free Wi-Fi", "Breakfast Included", "Rain Shower", "Workspace", "Smart TV"], description: "Sunlit room overlooking the botanical courtyard with warm teak finishes and espresso station.", imageUrl: "/images/room-deluxe.jpg", available: true },
      { id: 102, roomNumber: "502", roomType: "Executive Skyline Suite", pricePerNight: 10500, maxGuests: 3, totalUnits: 2, bedType: "1 King Bed + Lounge Sofa", sizeSqFt: 640, facilities: ["Free Wi-Fi", "Breakfast Included", "Lounge Access", "Soaking Tub", "City View"], description: "Spacious upper-floor suite with separate living parlor and complimentary evening refreshments.", imageUrl: "/images/room-suite.jpg", available: true }
    ],
    reviews: [
      { author: "Rohan Mehta", rating: 5, title: "Best Business & Leisure Hotel in Bengaluru", comment: "Whisper-quiet rooms, fast Wi-Fi, and the morning courtyard breakfast is among the finest in Indiranagar." }
    ]
  },
  {
    id: 2,
    name: "StayEase Azure Sands Resort",
    city: "Goa",
    address: "Sinquerim Beachfront Road, Candolim, North Goa 403515",
    starRating: 5,
    featured: true,
    imageUrl: "/images/hotel-goa.jpg",
    gallery: ["/images/hotel-goa.jpg", "/images/room-villa.jpg", "/images/room-suite.jpg"],
    facilities: ["Sea View", "Private Pool", "Beach Access", "Breakfast Included", "Free Wi-Fi", "Spa & Wellness", "Bar & Lounge"],
    description: "Perched right along the golden curve of Candolim Beach, Azure Sands Resort pairs whitewashed coastal architecture with warm teak louvers, sea-facing infinity pools, and secluded plunge pool villas.",
    rooms: [
      { id: 201, roomNumber: "204", roomType: "Coastal Breeze Deluxe", pricePerNight: 7800, maxGuests: 2, totalUnits: 5, bedType: "1 King Bed", sizeSqFt: 420, facilities: ["Sea View", "Private Balcony", "Free Wi-Fi", "Breakfast Included", "Smart TV"], description: "Breezy coastal room with louvered teak balcony doors facing the palms and ocean.", imageUrl: "/images/room-deluxe.jpg", available: true },
      { id: 202, roomNumber: "301", roomType: "Oceanfront Horizon Suite", pricePerNight: 12400, maxGuests: 3, totalUnits: 3, bedType: "1 Canopy King Bed", sizeSqFt: 720, facilities: ["Sea View", "Infinity Pool", "Breakfast Included", "Private Balcony", "Spa Access"], description: "Panoramic Arabian Sea views with wraparound sun deck and private beach cabana access.", imageUrl: "/images/room-suite.jpg", available: true },
      { id: 203, roomNumber: "V-01", roomType: "Private Plunge Pool Villa", pricePerNight: 18500, maxGuests: 4, totalUnits: 2, bedType: "2 King Bedrooms", sizeSqFt: 1250, facilities: ["Private Pool", "Butler Service", "Beach Access", "Breakfast Included", "Airport Shuttle"], description: "Standalone tropical villa with heated private plunge pool, outdoor rain shower, and teak sun deck.", imageUrl: "/images/room-villa.jpg", available: true }
    ],
    reviews: [
      { author: "Aarav Sharma", rating: 5, title: "Unforgettable Seafront Escape", comment: "Waking up to the ocean breeze in the Horizon Suite was magical. The staff arranged a surprise anniversary dinner by the pool." }
    ]
  },
  {
    id: 3,
    name: "StayEase Royal Heritage Haveli",
    city: "Jaipur",
    address: "Amer Palace Road, Pink City Heritage Enclave, Jaipur 302002",
    starRating: 5,
    featured: true,
    imageUrl: "/images/hotel-jaipur.jpg",
    gallery: ["/images/hotel-jaipur.jpg", "/images/room-suite.jpg", "/images/room-deluxe.jpg"],
    facilities: ["Heritage Courtyard", "Infinity Pool", "Breakfast Included", "Spa & Wellness", "Cultural Dining", "Free Wi-Fi"],
    description: "A restored 19th-century sandstone palace featuring hand-carved jharokha arches, lantern-lit courtyards, and serene reflecting pools with panoramic views of the Aravalli hills.",
    rooms: [
      { id: 301, roomNumber: "202", roomType: "Sandstone Heritage Room", pricePerNight: 6900, maxGuests: 2, totalUnits: 4, bedType: "1 Four-Poster King", sizeSqFt: 410, facilities: ["Courtyard View", "Free Wi-Fi", "Breakfast Included", "Cultural Concierge"], description: "Hand-painted Rajasthani frescoes paired with plush modern bedding and quiet garden access.", imageUrl: "/images/room-deluxe.jpg", available: true },
      { id: 302, roomNumber: "401", roomType: "Royal Jharokha Suite", pricePerNight: 13800, maxGuests: 4, totalUnits: 2, bedType: "1 King + Palace Alcove", sizeSqFt: 790, facilities: ["Palace Courtyard", "Infinity Pool", "Breakfast Included", "Spa Access", "Butler Service"], description: "Ornate sandstone window alcove overlooking the lantern-lit palace reflecting pool.", imageUrl: "/images/room-suite.jpg", available: true }
    ],
    reviews: [
      { author: "Ananya Rao", rating: 5, title: "Living Inside Royal Architecture", comment: "The sandstone courtyards glowing with brass lanterns at twilight felt straight out of a storybook." }
    ]
  },
  {
    id: 4,
    name: "StayEase Harbourfront Towers",
    city: "Mumbai",
    address: "48 Marine Drive Promenade, South Mumbai 400020",
    starRating: 5,
    featured: true,
    imageUrl: "/images/hotel-mumbai.jpg",
    gallery: ["/images/hotel-mumbai.jpg", "/images/room-suite.jpg", "/images/room-deluxe.jpg"],
    facilities: ["Sea View", "Free Wi-Fi", "Breakfast Included", "Rooftop Lounge", "Gym", "Airport Shuttle", "Workspace"],
    description: "Overlooking the Queen's Necklace bay, Harbourfront Towers blends timeless Art Deco stonework with floor-to-ceiling ocean suites, a rooftop sky lounge, and 24-hour personal butler concierge.",
    rooms: [
      { id: 401, roomNumber: "708", roomType: "Marine Bay Art-Deco Room", pricePerNight: 8400, maxGuests: 2, totalUnits: 4, bedType: "1 King Bed", sizeSqFt: 440, facilities: ["Sea View", "Free Wi-Fi", "Breakfast Included", "Gym", "Workspace"], description: "Inspired by South Mumbai's Art Deco era with marble bath and promenade sunset views.", imageUrl: "/images/room-deluxe.jpg", available: true },
      { id: 402, roomNumber: "1601", roomType: "Imperial Harbour Penthouse", pricePerNight: 16900, maxGuests: 4, totalUnits: 2, bedType: "2 King Beds + Salon", sizeSqFt: 1180, facilities: ["Sea View", "Rooftop Lounge", "Butler Service", "Airport Shuttle", "Breakfast Included"], description: "16th-floor penthouse commanding sweeping views over Marine Drive and the Arabian Sea.", imageUrl: "/images/room-suite.jpg", available: true }
    ],
    reviews: [
      { author: "Aarav Sharma", rating: 5, title: "Stunning Views Over Marine Drive", comment: "Watching the sunset from the 16th-floor suite while sipping filter coffee was unforgettable." }
    ]
  },
  {
    id: 5,
    name: "StayEase Imperial Twilight Crown",
    city: "Udaipur",
    address: "Pichola Lake Promenade, Udaipur, Rajasthan 313001",
    starRating: 4,
    featured: false,
    imageUrl: "/images/hero-hotel.jpg",
    gallery: ["/images/hero-hotel.jpg", "/images/room-suite.jpg", "/images/room-villa.jpg"],
    facilities: ["Lake View", "Free Wi-Fi", "Breakfast Included", "Spa & Wellness", "Rooftop Dining", "Airport Shuttle"],
    description: "An intimate boutique retreat overlooking tranquil lake waters and illuminated palace facades, offering romantic terrace dining, Ayurvedic spa rituals, and artisanal suites.",
    rooms: [
      { id: 501, roomNumber: "105", roomType: "Lakeview Classic Room", pricePerNight: 5400, maxGuests: 2, totalUnits: 5, bedType: "1 Queen Bed", sizeSqFt: 340, facilities: ["Lake View", "Free Wi-Fi", "Breakfast Included", "Smart TV"], description: "Cozy lakefront room featuring warm brass accents and tranquil sunrise vistas.", imageUrl: "/images/room-deluxe.jpg", available: true },
      { id: 502, roomNumber: "304", roomType: "Twilight Palace Suite", pricePerNight: 11200, maxGuests: 3, totalUnits: 2, bedType: "1 King Bed", sizeSqFt: 680, facilities: ["Lake View", "Spa Access", "Breakfast Included", "Private Terrace", "Free Wi-Fi"], description: "Private stone terrace ideal for candlelit dinners overlooking Pichola Lake.", imageUrl: "/images/room-suite.jpg", available: true },
      { id: 503, roomNumber: "V-05", roomType: "Royal Garden Pool Pavilion", pricePerNight: 15800, maxGuests: 4, totalUnits: 2, bedType: "2 King Bedrooms", sizeSqFt: 1100, facilities: ["Private Pool", "Lake View", "Breakfast Included", "Butler Service", "Spa Access"], description: "Secluded garden pavilion with heated plunge pool and private concierge team.", imageUrl: "/images/room-villa.jpg", available: true }
    ],
    reviews: [
      { author: "Ananya Rao", rating: 4, title: "Peaceful Lakeside Retreat", comment: "Loved the evening lakeside tea and spa ritual. Will definitely return on our next Rajasthan trip." }
    ]
  }
];

module.exports = (req, res) => {
  res.status(200).json({ hotels: HOTELS });
};

module.exports.HOTELS = HOTELS;
