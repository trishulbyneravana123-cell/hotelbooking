package com.stayease.config;

import com.stayease.model.*;
import com.stayease.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final HotelRepository hotelRepository;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            HotelRepository hotelRepository,
            RoomRepository roomRepository,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository,
            ReviewRepository reviewRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.hotelRepository = hotelRepository;
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0 || hotelRepository.count() > 0) {
            return;
        }

        // 1. Seed Users (Admin + Customers)
        User admin = userRepository.save(new User(
                "Trishul Admin",
                "admin@stayease.com",
                passwordEncoder.encode("admin123"),
                "+91 98450 11223",
                "MG Road Executive Wing, Bengaluru",
                Role.ADMIN
        ));

        User customer1 = userRepository.save(new User(
                "Aarav Sharma",
                "customer@stayease.com",
                passwordEncoder.encode("customer123"),
                "+91 98765 43210",
                "Indiranagar 100ft Road, Bengaluru",
                Role.CUSTOMER
        ));

        User customer2 = userRepository.save(new User(
                "Ananya Rao",
                "ananya@stayease.com",
                passwordEncoder.encode("customer123"),
                "+91 98112 33445",
                "Bandra West, Mumbai",
                Role.CUSTOMER
        ));

        User customer3 = userRepository.save(new User(
                "Rohan Mehta",
                "rohan@stayease.com",
                passwordEncoder.encode("customer123"),
                "+91 99001 77889",
                "C-Scheme, Jaipur",
                Role.CUSTOMER
        ));

        // 2. Seed Hotels
        Hotel blrHotel = createHotel(
                "StayEase Grand Gardenia",
                "Bengaluru",
                "12 Residency Botanical Boulevard, Indiranagar, Bengaluru 560038",
                "An architectural sanctuary surrounded by lush tropical courtyards in the heart of Bengaluru. Designed for both executive travelers and weekend escapes, featuring farm-to-table dining, tranquil reflection pools, and high-speed fiber suites.",
                5,
                "Free Wi-Fi, Infinity Pool, Breakfast Included, Spa & Wellness, Airport Shuttle, Workspace, Gym",
                "/images/hotel-bengaluru.jpg",
                "/images/hotel-bengaluru.jpg,/images/room-deluxe.jpg,/images/room-suite.jpg",
                "gardenia@stayease.com",
                "+91 80 4412 8800",
                true
        );

        Hotel goaHotel = createHotel(
                "StayEase Azure Sands Resort",
                "Goa",
                "Sinquerim Beachfront Road, Candolim, North Goa 403515",
                "Perched right along the golden curve of Candolim Beach, Azure Sands Resort pairs whitewashed coastal architecture with warm teak louvers, sea-facing infinity pools, and secluded plunge pool villas.",
                5,
                "Sea View, Private Pool, Beach Access, Breakfast Included, Free Wi-Fi, Spa & Wellness, Bar & Lounge",
                "/images/hotel-goa.jpg",
                "/images/hotel-goa.jpg,/images/room-villa.jpg,/images/room-suite.jpg",
                "azuresands@stayease.com",
                "+91 832 248 9100",
                true
        );

        Hotel jaipurHotel = createHotel(
                "StayEase Royal Heritage Haveli",
                "Jaipur",
                "Amer Palace Road, Pink City Heritage Enclave, Jaipur 302002",
                "A restored 19th-century sandstone palace featuring hand-carved jharokha arches, lantern-lit courtyards, and serene reflecting pools with panoramic views of the Aravalli hills.",
                5,
                "Heritage Courtyard, Infinity Pool, Breakfast Included, Spa & Wellness, Cultural Dining, Free Wi-Fi",
                "/images/hotel-jaipur.jpg",
                "/images/hotel-jaipur.jpg,/images/room-suite.jpg,/images/room-deluxe.jpg",
                "royalhaveli@stayease.com",
                "+91 141 267 5400",
                true
        );

        Hotel mumbaiHotel = createHotel(
                "StayEase Harbourfront Towers",
                "Mumbai",
                "48 Marine Drive Promenade, South Mumbai 400020",
                "Overlooking the Queen's Necklace bay, Harbourfront Towers blends timeless Art Deco stonework with floor-to-ceiling ocean suites, a rooftop sky lounge, and 24-hour personal butler concierge.",
                5,
                "Sea View, Free Wi-Fi, Breakfast Included, Rooftop Lounge, Gym, Airport Shuttle, Workspace",
                "/images/hotel-mumbai.jpg",
                "/images/hotel-mumbai.jpg,/images/room-suite.jpg,/images/room-deluxe.jpg",
                "harbourfront@stayease.com",
                "+91 22 6634 7200",
                true
        );

        Hotel udaipurHotel = createHotel(
                "StayEase Imperial Twilight Crown",
                "Udaipur",
                "Pichola Lake Promenade, Udaipur, Rajasthan 313001",
                "An intimate boutique retreat overlooking tranquil lake waters and illuminated palace facades, offering romantic terrace dining, Ayurvedic spa rituals, and artisanal suites.",
                4,
                "Lake View, Free Wi-Fi, Breakfast Included, Spa & Wellness, Rooftop Dining, Airport Shuttle",
                "/images/hero-hotel.jpg",
                "/images/hero-hotel.jpg,/images/room-suite.jpg,/images/room-deluxe.jpg",
                "imperial@stayease.com",
                "+91 294 243 3900",
                false
        );

        List<Hotel> savedHotels = hotelRepository.saveAll(List.of(blrHotel, goaHotel, jaipurHotel, mumbaiHotel, udaipurHotel));
        blrHotel = savedHotels.get(0);
        goaHotel = savedHotels.get(1);
        jaipurHotel = savedHotels.get(2);
        mumbaiHotel = savedHotels.get(3);
        udaipurHotel = savedHotels.get(4);

        // 3. Seed Rooms
        Room blrDeluxe = createRoom(blrHotel, "101", "Deluxe Courtyard King", "6200.00", 2, 4, "1 King Bed", 390,
                "Free Wi-Fi, Breakfast Included, Rain Shower, Ergonomic Desk, Smart TV",
                "Sunlit room overlooking the botanical courtyard with warm teak finishes and espresso station.",
                "/images/room-deluxe.jpg");
        Room blrSuite = createRoom(blrHotel, "502", "Executive Skyline Suite", "10500.00", 3, 2, "1 King Bed + Lounge Sofa", 640,
                "Free Wi-Fi, Breakfast Included, Lounge Access, Soaking Tub, City View",
                "Spacious upper-floor suite with separate living parlor and complimentary evening refreshments.",
                "/images/room-suite.jpg");

        Room goaDeluxe = createRoom(goaHotel, "204", "Coastal Breeze Deluxe", "7800.00", 2, 5, "1 King Bed", 420,
                "Sea View, Private Balcony, Free Wi-Fi, Breakfast Included, Smart TV",
                "Breezy coastal room with louvered teak balcony doors facing the palms and ocean.",
                "/images/room-deluxe.jpg");
        Room goaSuite = createRoom(goaHotel, "301", "Oceanfront Horizon Suite", "12400.00", 3, 3, "1 Canopy King Bed", 720,
                "Sea View, Infinity Pool, Breakfast Included, Private Balcony, Spa Access",
                "Panoramic Arabian Sea views with wraparound sun deck and private beach cabana access.",
                "/images/room-suite.jpg");
        Room goaVilla = createRoom(goaHotel, "V-01", "Private Plunge Pool Villa", "18500.00", 4, 2, "2 King Bedrooms", 1250,
                "Private Pool, Butler Service, Beach Access, Breakfast Included, Airport Shuttle",
                "Standalone tropical villa with heated private plunge pool, outdoor rain shower, and teak sun deck.",
                "/images/room-villa.jpg");

        Room jprDeluxe = createRoom(jaipurHotel, "202", "Sandstone Heritage Room", "6900.00", 2, 4, "1 Four-Poster King", 410,
                "Courtyard View, Free Wi-Fi, Breakfast Included, Cultural Concierge",
                "Hand-painted Rajasthani frescoes paired with plush modern bedding and quiet garden access.",
                "/images/room-deluxe.jpg");
        Room jprSuite = createRoom(jaipurHotel, "401", "Royal Jharokha Suite", "13800.00", 4, 2, "1 King + Palace Alcove", 790,
                "Palace Courtyard, Infinity Pool, Breakfast Included, Spa Access, Butler Service",
                "Ornate sandstone window alcove overlooking the lantern-lit palace reflecting pool.",
                "/images/room-suite.jpg");

        Room mumDeluxe = createRoom(mumbaiHotel, "708", "Marine Bay Art-Deco Room", "8400.00", 2, 4, "1 King Bed", 440,
                "Sea View, Free Wi-Fi, Breakfast Included, Gym, Workspace",
                "Inspired by South Mumbai's Art Deco era with marble bath and promenade sunset views.",
                "/images/room-deluxe.jpg");
        Room mumSuite = createRoom(mumbaiHotel, "1601", "Imperial Harbour Penthouse", "16900.00", 4, 2, "2 King Beds + Salon", 1180,
                "Sea View, Rooftop Lounge, Butler Service, Airport Shuttle, Breakfast Included",
                "16th-floor penthouse commanding sweeping views over Marine Drive and the Arabian Sea.",
                "/images/room-suite.jpg");

        Room udpStandard = createRoom(udaipurHotel, "105", "Lakeview Classic Room", "5400.00", 2, 5, "1 Queen Bed", 340,
                "Lake View, Free Wi-Fi, Breakfast Included, Smart TV",
                "Cozy lakefront room featuring warm brass accents and tranquil sunrise vistas.",
                "/images/room-deluxe.jpg");
        Room udpSuite = createRoom(udaipurHotel, "304", "Twilight Palace Suite", "11200.00", 3, 2, "1 King Bed", 680,
                "Lake View, Spa Access, Breakfast Included, Private Terrace, Free Wi-Fi",
                "Private stone terrace ideal for candlelit dinners overlooking Pichola Lake.",
                "/images/room-suite.jpg");
        Room udpVilla = createRoom(udaipurHotel, "V-05", "Royal Garden Pool Pavilion", "15800.00", 4, 2, "2 King Bedrooms", 1100,
                "Private Pool, Lake View, Breakfast Included, Butler Service, Spa Access",
                "Secluded garden pavilion with heated plunge pool and private concierge team.",
                "/images/room-villa.jpg");

        roomRepository.saveAll(List.of(
                blrDeluxe, blrSuite,
                goaDeluxe, goaSuite, goaVilla,
                jprDeluxe, jprSuite,
                mumDeluxe, mumSuite,
                udpStandard, udpSuite, udpVilla
        ));

        // 4. Seed Reviews
        reviewRepository.saveAll(List.of(
                createReview(goaHotel, customer1, 5, "Unforgettable Seafront Escape",
                        "Waking up to the ocean breeze in the Horizon Suite was magical. The staff arranged a surprise anniversary dinner by the pool."),
                createReview(jaipurHotel, customer2, 5, "Living Inside Royal Architecture",
                        "The sandstone courtyards glowing with brass lanterns at twilight felt straight out of a storybook. Impeccable cleanliness and hospitality."),
                createReview(blrHotel, customer3, 5, "Best Business & Leisure Hotel in Bengaluru",
                        "Whisper-quiet rooms, fast Wi-Fi, and the morning courtyard breakfast is among the finest in Indiranagar."),
                createReview(mumbaiHotel, customer1, 5, "Stunning Views Over Marine Drive",
                        "Watching the sunset from the 16th-floor suite while sipping filter coffee was unforgettable. Check-in took less than two minutes."),
                createReview(udaipurHotel, customer2, 4, "Peaceful Lakeside Retreat",
                        "Loved the evening lakeside tea and spa ritual. Will definitely return with family on our next Rajasthan trip.")
        ));

        // 5. Seed Sample Bookings & Payments
        LocalDate today = LocalDate.now();
        Booking b1 = createSampleBooking(
                "SE-2026-841021",
                customer1, goaHotel, goaSuite,
                today.plusDays(10), today.plusDays(13),
                2, 1,
                BookingStatus.CONFIRMED,
                PaymentMethod.SIMULATED_CARD, PaymentStatus.PAID, "4242",
                "High floor ocean-facing room if possible."
        );
        Booking b2 = createSampleBooking(
                "SE-2026-739154",
                customer2, jaipurHotel, jprSuite,
                today.plusDays(18), today.plusDays(20),
                2, 1,
                BookingStatus.APPROVED,
                PaymentMethod.SIMULATED_UPI, PaymentStatus.PAID, "UPI",
                "Airport pickup requested for 4:00 PM."
        );
        Booking b3 = createSampleBooking(
                "SE-2026-502318",
                customer1, blrHotel, blrDeluxe,
                today.minusDays(14), today.minusDays(12),
                1, 1,
                BookingStatus.APPROVED,
                PaymentMethod.CASH_ON_ARRIVAL, PaymentStatus.PAID, "CASH",
                "Early check-in completed smoothly."
        );

        bookingRepository.saveAll(List.of(b1, b2, b3));

        // Attach admin reference note via unused variable suppression-free log
        System.out.println("StayEase seed data initialized. Admin: " + admin.getEmail() + " | Demo Customer: " + customer1.getEmail());
    }

    private Hotel createHotel(
            String name, String city, String address, String description,
            int starRating, String facilities, String imageUrl, String galleryImages,
            String contactEmail, String contactPhone, boolean featured
    ) {
        Hotel h = new Hotel();
        h.setName(name);
        h.setCity(city);
        h.setAddress(address);
        h.setDescription(description);
        h.setStarRating(starRating);
        h.setFacilities(facilities);
        h.setImageUrl(imageUrl);
        h.setGalleryImages(galleryImages);
        h.setContactEmail(contactEmail);
        h.setContactPhone(contactPhone);
        h.setFeatured(featured);
        return h;
    }

    private Room createRoom(
            Hotel hotel, String roomNumber, String roomType, String price,
            int maxGuests, int totalUnits, String bedType, int sizeSqFt,
            String facilities, String description, String imageUrl
    ) {
        Room r = new Room();
        r.setHotel(hotel);
        r.setRoomNumber(roomNumber);
        r.setRoomType(roomType);
        r.setPricePerNight(new BigDecimal(price));
        r.setMaxGuests(maxGuests);
        r.setTotalUnits(totalUnits);
        r.setBedType(bedType);
        r.setSizeSqFt(sizeSqFt);
        r.setFacilities(facilities);
        r.setDescription(description);
        r.setImageUrl(imageUrl);
        r.setAvailable(true);
        return r;
    }

    private Review createReview(Hotel hotel, User user, int rating, String title, String comment) {
        Review rev = new Review();
        rev.setHotel(hotel);
        rev.setUser(user);
        rev.setRating(rating);
        rev.setTitle(title);
        rev.setComment(comment);
        return rev;
    }

    private Booking createSampleBooking(
            String code, User user, Hotel hotel, Room room,
            LocalDate checkIn, LocalDate checkOut, int guests, int numRooms,
            BookingStatus status, PaymentMethod method, PaymentStatus payStatus,
            String lastFour, String specialRequests
    ) {
        int nights = (int) java.time.temporal.ChronoUnit.DAYS.between(checkIn, checkOut);
        BigDecimal subtotal = room.getPricePerNight()
                .multiply(BigDecimal.valueOf(nights))
                .multiply(BigDecimal.valueOf(numRooms));
        BigDecimal tax = subtotal.multiply(new BigDecimal("0.12")).setScale(2, java.math.RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(tax).setScale(2, java.math.RoundingMode.HALF_UP);

        Booking b = new Booking();
        b.setBookingCode(code);
        b.setUser(user);
        b.setHotel(hotel);
        b.setRoom(room);
        b.setCustomerName(user.getFullName());
        b.setCustomerEmail(user.getEmail());
        b.setCustomerPhone(user.getPhone());
        b.setCheckInDate(checkIn);
        b.setCheckOutDate(checkOut);
        b.setNumNights(nights);
        b.setNumGuests(guests);
        b.setNumRooms(numRooms);
        b.setPricePerNight(room.getPricePerNight());
        b.setTaxAmount(tax);
        b.setTotalPrice(total);
        b.setSpecialRequests(specialRequests);
        b.setStatus(status);

        Payment p = new Payment();
        p.setBooking(b);
        p.setTransactionId("TXN-" + code.substring(code.length() - 6));
        p.setAmount(total);
        p.setPaymentMethod(method);
        p.setPaymentStatus(payStatus);
        p.setCardLastFour(lastFour);
        if (payStatus == PaymentStatus.PAID) {
            p.setPaidAt(LocalDateTime.now().minusDays(1));
        }
        b.setPayment(p);
        return b;
    }
}
