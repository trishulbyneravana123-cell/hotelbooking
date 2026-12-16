package com.stayease.service;

import com.stayease.dto.BookingFormRequest;
import com.stayease.dto.PaymentFormRequest;
import com.stayease.exception.BookingException;
import com.stayease.exception.ResourceNotFoundException;
import com.stayease.model.*;
import com.stayease.repository.BookingRepository;
import com.stayease.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class BookingService {

    public static final BigDecimal TAX_RATE = new BigDecimal("0.12");

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final HotelService hotelService;

    public BookingService(
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository,
            HotelService hotelService
    ) {
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.hotelService = hotelService;
    }

    @Transactional(readOnly = true)
    public int getAvailableUnits(Long roomId, LocalDate checkIn, LocalDate checkOut) {
        Room room = hotelService.getRoomById(roomId);
        if (!room.isAvailable()) {
            return 0;
        }
        if (checkIn == null || checkOut == null || !checkOut.isAfter(checkIn)) {
            return room.getTotalUnits();
        }
        int bookedUnits = bookingRepository.sumOverlappingBookedUnits(
                roomId, checkIn, checkOut, BookingStatus.CANCELLED
        );
        return Math.max(0, room.getTotalUnits() - bookedUnits);
    }

    public Booking createBooking(User user, BookingFormRequest req) {
        Room room = hotelService.getRoomById(req.getRoomId());
        if (!room.isAvailable()) {
            throw new BookingException("This room category is currently closed for maintenance.");
        }

        LocalDate today = LocalDate.now();
        if (req.getCheckInDate() == null || req.getCheckOutDate() == null) {
            throw new BookingException("Please select both check-in and check-out dates.");
        }
        if (req.getCheckInDate().isBefore(today)) {
            throw new BookingException("Check-in date cannot be in the past.");
        }
        if (!req.getCheckOutDate().isAfter(req.getCheckInDate())) {
            throw new BookingException("Check-out date must be at least 1 night after check-in.");
        }

        int maxAllowedGuests = room.getMaxGuests() * req.getNumRooms();
        if (req.getNumGuests() > maxAllowedGuests) {
            throw new BookingException(
                    "Selected room configuration supports up to " + maxAllowedGuests +
                    " guests (" + room.getMaxGuests() + " per room). Please add another room or reduce guests."
            );
        }

        int availableUnits = getAvailableUnits(room.getId(), req.getCheckInDate(), req.getCheckOutDate());
        if (req.getNumRooms() > availableUnits) {
            throw new BookingException(
                    availableUnits == 0
                            ? "This room is fully booked for your selected dates. Please choose different dates or another room."
                            : "Only " + availableUnits + " room(s) available for these overlapping dates."
            );
        }

        int nights = (int) ChronoUnit.DAYS.between(req.getCheckInDate(), req.getCheckOutDate());
        BigDecimal subtotal = room.getPricePerNight()
                .multiply(BigDecimal.valueOf(nights))
                .multiply(BigDecimal.valueOf(req.getNumRooms()));
        BigDecimal taxAmount = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalPrice = subtotal.add(taxAmount).setScale(2, RoundingMode.HALF_UP);

        Booking booking = new Booking();
        booking.setBookingCode(generateBookingCode());
        booking.setUser(user);
        booking.setHotel(room.getHotel());
        booking.setRoom(room);
        booking.setCustomerName(req.getCustomerName().trim());
        booking.setCustomerEmail(req.getCustomerEmail().trim());
        booking.setCustomerPhone(req.getCustomerPhone().trim());
        booking.setCheckInDate(req.getCheckInDate());
        booking.setCheckOutDate(req.getCheckOutDate());
        booking.setNumNights(nights);
        booking.setNumGuests(req.getNumGuests());
        booking.setNumRooms(req.getNumRooms());
        booking.setPricePerNight(room.getPricePerNight());
        booking.setTaxAmount(taxAmount);
        booking.setTotalPrice(totalPrice);
        booking.setSpecialRequests(req.getSpecialRequests() != null ? req.getSpecialRequests().trim() : "");
        booking.setStatus(BookingStatus.PENDING_PAYMENT);

        Booking saved = bookingRepository.save(booking);

        Payment payment = new Payment();
        payment.setBooking(saved);
        payment.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payment.setAmount(totalPrice);
        payment.setPaymentMethod(PaymentMethod.CASH_ON_ARRIVAL);
        payment.setPaymentStatus(PaymentStatus.PENDING);
        paymentRepository.save(payment);

        saved.setPayment(payment);
        return saved;
    }

    public Booking processSimulatedPayment(Long bookingId, User actingUser, PaymentFormRequest req) {
        Booking booking = getBookingForUserOrAdmin(bookingId, actingUser);
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BookingException("Cannot process payment for a cancelled booking.");
        }

        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found."));

        PaymentMethod method = req.getPaymentMethod();
        payment.setPaymentMethod(method);

        if (method == PaymentMethod.SIMULATED_CARD) {
            String digits = req.getCardNumber() != null ? req.getCardNumber().replaceAll("\\D", "") : "";
            if (digits.length() < 12) {
                throw new BookingException("Please enter a valid 16-digit simulated card number.");
            }
            if (req.getCardHolderName() == null || req.getCardHolderName().isBlank()) {
                throw new BookingException("Cardholder name is required for simulated card payment.");
            }
            payment.setCardLastFour(digits.substring(digits.length() - 4));
            payment.setPaymentStatus(PaymentStatus.PAID);
            payment.setPaidAt(LocalDateTime.now());
            payment.setTransactionId("SIM-CARD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        } else if (method == PaymentMethod.SIMULATED_UPI) {
            String upi = req.getUpiId() != null ? req.getUpiId().trim() : "";
            if (!upi.contains("@")) {
                throw new BookingException("Please enter a valid simulated UPI ID (e.g. name@upi).");
            }
            payment.setCardLastFour("UPI");
            payment.setPaymentStatus(PaymentStatus.PAID);
            payment.setPaidAt(LocalDateTime.now());
            payment.setTransactionId("SIM-UPI-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        } else {
            payment.setCardLastFour("CASH");
            payment.setPaymentStatus(PaymentStatus.PENDING);
            payment.setPaidAt(null);
            payment.setTransactionId("COA-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        paymentRepository.save(payment);
        return bookingRepository.save(booking);
    }

    public Booking cancelBooking(Long bookingId, User actingUser) {
        Booking booking = getBookingForUserOrAdmin(bookingId, actingUser);
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            return booking;
        }
        booking.setStatus(BookingStatus.CANCELLED);
        Payment payment = booking.getPayment();
        if (payment != null && payment.getPaymentStatus() == PaymentStatus.PAID) {
            payment.setPaymentStatus(PaymentStatus.REFUNDED);
            paymentRepository.save(payment);
        }
        return bookingRepository.save(booking);
    }

    public Booking approveBookingByAdmin(Long bookingId) {
        Booking booking = getBookingById(bookingId);
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BookingException("Cancelled bookings cannot be approved.");
        }
        booking.setStatus(BookingStatus.APPROVED);
        return bookingRepository.save(booking);
    }

    @Transactional(readOnly = true)
    public Booking getBookingById(Long bookingId) {
        return bookingRepository.findDetailedById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));
    }

    @Transactional(readOnly = true)
    public Booking getBookingForUserOrAdmin(Long bookingId, User actingUser) {
        Booking booking = getBookingById(bookingId);
        boolean isAdmin = actingUser.getRole() == Role.ADMIN;
        if (!isAdmin && !booking.getUser().getId().equals(actingUser.getId())) {
            throw new BookingException("You do not have permission to access this booking.");
        }
        return booking;
    }

    @Transactional(readOnly = true)
    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional(readOnly = true)
    public List<Booking> getAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public long countAllBookings() {
        return bookingRepository.count();
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalPaidRevenue() {
        BigDecimal paid = paymentRepository.sumAmountByStatus(PaymentStatus.PAID);
        return paid != null ? paid : BigDecimal.ZERO;
    }

    @Transactional(readOnly = true)
    public BigDecimal getExpectedActiveRevenue() {
        return bookingRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(b -> b.getStatus() != BookingStatus.CANCELLED)
                .map(Booking::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private String generateBookingCode() {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "SE-" + LocalDate.now().getYear() + "-" + suffix;
    }
}
