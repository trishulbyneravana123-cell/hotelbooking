package com.stayease.controller;

import com.stayease.dto.BookingFormRequest;
import com.stayease.dto.PaymentFormRequest;
import com.stayease.exception.BookingException;
import com.stayease.model.Booking;
import com.stayease.model.Room;
import com.stayease.model.User;
import com.stayease.service.BookingService;
import com.stayease.service.HotelService;
import com.stayease.service.UserService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Map;

@Controller
public class BookingController {

    private final BookingService bookingService;
    private final HotelService hotelService;
    private final UserService userService;

    public BookingController(BookingService bookingService, HotelService hotelService, UserService userService) {
        this.bookingService = bookingService;
        this.hotelService = hotelService;
        this.userService = userService;
    }

    @GetMapping("/api/availability")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> checkAvailability(
            @RequestParam Long roomId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
            @RequestParam(defaultValue = "1") int numRooms
    ) {
        Room room = hotelService.getRoomById(roomId);
        if (!checkOut.isAfter(checkIn)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "valid", false,
                    "message", "Check-out date must be after check-in date."
            ));
        }

        int availableUnits = bookingService.getAvailableUnits(roomId, checkIn, checkOut);
        long nights = ChronoUnit.DAYS.between(checkIn, checkOut);
        BigDecimal subtotal = room.getPricePerNight()
                .multiply(BigDecimal.valueOf(nights))
                .multiply(BigDecimal.valueOf(Math.max(1, numRooms)));
        BigDecimal tax = subtotal.multiply(BookingService.TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(tax).setScale(2, RoundingMode.HALF_UP);

        return ResponseEntity.ok(Map.of(
                "valid", availableUnits >= numRooms,
                "availableUnits", availableUnits,
                "nights", nights,
                "pricePerNight", room.getPricePerNight(),
                "subtotal", subtotal,
                "taxAmount", tax,
                "totalPrice", total,
                "message", availableUnits >= numRooms
                        ? availableUnits + " room(s) available for these dates"
                        : "Only " + availableUnits + " room(s) remaining for selected dates"
        ));
    }

    @GetMapping("/bookings/new")
    public String newBookingForm(
            @RequestParam Long roomId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
            @RequestParam(required = false, defaultValue = "2") int guests,
            @RequestParam(required = false, defaultValue = "1") int numRooms,
            Authentication authentication,
            Model model
    ) {
        Room room = hotelService.getRoomById(roomId);
        User user = userService.getByEmail(authentication.getName());

        LocalDate effectiveCheckIn = checkIn != null ? checkIn : LocalDate.now().plusDays(1);
        LocalDate effectiveCheckOut = (checkOut != null && checkOut.isAfter(effectiveCheckIn))
                ? checkOut
                : effectiveCheckIn.plusDays(2);

        BookingFormRequest form = new BookingFormRequest();
        form.setRoomId(room.getId());
        form.setCustomerName(user.getFullName());
        form.setCustomerEmail(user.getEmail());
        form.setCustomerPhone(user.getPhone());
        form.setCheckInDate(effectiveCheckIn);
        form.setCheckOutDate(effectiveCheckOut);
        form.setNumGuests(Math.max(1, guests));
        form.setNumRooms(Math.max(1, numRooms));

        populateBookingModel(model, room, form);
        return "bookings/create";
    }

    @PostMapping("/bookings/create")
    public String createBooking(
            Authentication authentication,
            @Valid @ModelAttribute("bookingForm") BookingFormRequest bookingForm,
            BindingResult bindingResult,
            RedirectAttributes redirectAttributes,
            Model model
    ) {
        Room room = hotelService.getRoomById(bookingForm.getRoomId());
        if (bindingResult.hasErrors()) {
            populateBookingModel(model, room, bookingForm);
            return "bookings/create";
        }

        User user = userService.getByEmail(authentication.getName());
        try {
            Booking saved = bookingService.createBooking(user, bookingForm);
            redirectAttributes.addFlashAttribute(
                    "successMessage",
                    "Reservation held under code " + saved.getBookingCode() + ". Complete payment below to confirm."
            );
            return "redirect:/payments/" + saved.getId();
        } catch (BookingException ex) {
            model.addAttribute("errorMessage", ex.getMessage());
            populateBookingModel(model, room, bookingForm);
            return "bookings/create";
        }
    }

    @GetMapping("/payments/{bookingId}")
    public String paymentPage(@PathVariable Long bookingId, Authentication authentication, Model model) {
        User user = userService.getByEmail(authentication.getName());
        Booking booking = bookingService.getBookingForUserOrAdmin(bookingId, user);
        model.addAttribute("booking", booking);
        model.addAttribute("paymentForm", new PaymentFormRequest());
        model.addAttribute("activeNav", "dashboard");
        return "bookings/payment";
    }

    @PostMapping("/payments/{bookingId}")
    public String submitPayment(
            @PathVariable Long bookingId,
            Authentication authentication,
            @Valid @ModelAttribute("paymentForm") PaymentFormRequest paymentForm,
            BindingResult bindingResult,
            RedirectAttributes redirectAttributes,
            Model model
    ) {
        User user = userService.getByEmail(authentication.getName());
        Booking booking = bookingService.getBookingForUserOrAdmin(bookingId, user);
        if (bindingResult.hasErrors()) {
            model.addAttribute("booking", booking);
            return "bookings/payment";
        }

        try {
            Booking confirmed = bookingService.processSimulatedPayment(bookingId, user, paymentForm);
            redirectAttributes.addFlashAttribute(
                    "successMessage",
                    "Booking " + confirmed.getBookingCode() + " is confirmed!"
            );
            return "redirect:/bookings/" + confirmed.getId() + "/confirmation";
        } catch (BookingException ex) {
            model.addAttribute("booking", booking);
            model.addAttribute("errorMessage", ex.getMessage());
            return "bookings/payment";
        }
    }

    @GetMapping("/bookings/{bookingId}/confirmation")
    public String confirmationPage(@PathVariable Long bookingId, Authentication authentication, Model model) {
        User user = userService.getByEmail(authentication.getName());
        Booking booking = bookingService.getBookingForUserOrAdmin(bookingId, user);
        model.addAttribute("booking", booking);
        model.addAttribute("activeNav", "dashboard");
        return "bookings/confirmation";
    }

    @GetMapping("/bookings/{bookingId}")
    public String bookingDetails(@PathVariable Long bookingId, Authentication authentication, Model model) {
        User user = userService.getByEmail(authentication.getName());
        Booking booking = bookingService.getBookingForUserOrAdmin(bookingId, user);
        model.addAttribute("booking", booking);
        model.addAttribute("activeNav", "dashboard");
        return "bookings/detail";
    }

    @PostMapping("/bookings/{bookingId}/cancel")
    public String cancelBooking(
            @PathVariable Long bookingId,
            Authentication authentication,
            RedirectAttributes redirectAttributes
    ) {
        User user = userService.getByEmail(authentication.getName());
        Booking cancelled = bookingService.cancelBooking(bookingId, user);
        redirectAttributes.addFlashAttribute(
                "successMessage",
                "Booking " + cancelled.getBookingCode() + " has been cancelled."
        );
        return "redirect:/dashboard";
    }

    private void populateBookingModel(Model model, Room room, BookingFormRequest form) {
        LocalDate checkIn = form.getCheckInDate() != null ? form.getCheckInDate() : LocalDate.now().plusDays(1);
        LocalDate checkOut = (form.getCheckOutDate() != null && form.getCheckOutDate().isAfter(checkIn))
                ? form.getCheckOutDate()
                : checkIn.plusDays(2);

        int availableUnits = bookingService.getAvailableUnits(room.getId(), checkIn, checkOut);
        long nights = Math.max(1, ChronoUnit.DAYS.between(checkIn, checkOut));
        BigDecimal subtotal = room.getPricePerNight()
                .multiply(BigDecimal.valueOf(nights))
                .multiply(BigDecimal.valueOf(Math.max(1, form.getNumRooms())));
        BigDecimal taxAmount = subtotal.multiply(BookingService.TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalPrice = subtotal.add(taxAmount).setScale(2, RoundingMode.HALF_UP);

        model.addAttribute("room", room);
        model.addAttribute("hotel", room.getHotel());
        model.addAttribute("bookingForm", form);
        model.addAttribute("availableUnits", availableUnits);
        model.addAttribute("nights", nights);
        model.addAttribute("subtotal", subtotal);
        model.addAttribute("taxAmount", taxAmount);
        model.addAttribute("totalPrice", totalPrice);
        model.addAttribute("minDate", LocalDate.now());
        model.addAttribute("activeNav", "hotels");
    }
}
