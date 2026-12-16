package com.stayease.controller;

import com.stayease.dto.HotelFormRequest;
import com.stayease.dto.RoomFormRequest;
import com.stayease.model.BookingStatus;
import com.stayease.model.Hotel;
import com.stayease.service.BookingService;
import com.stayease.service.HotelService;
import com.stayease.service.UserService;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.math.BigDecimal;
import java.util.List;

@Controller
@RequestMapping("/admin")
public class AdminController {

    private final HotelService hotelService;
    private final BookingService bookingService;
    private final UserService userService;

    public AdminController(HotelService hotelService, BookingService bookingService, UserService userService) {
        this.hotelService = hotelService;
        this.bookingService = bookingService;
        this.userService = userService;
    }

    @GetMapping
    public String adminDashboard(
            @RequestParam(required = false) Long editHotelId,
            @RequestParam(defaultValue = "overview") String tab,
            Model model
    ) {
        HotelFormRequest hotelForm = new HotelFormRequest();
        if (editHotelId != null) {
            Hotel existing = hotelService.getHotelById(editHotelId);
            hotelForm.setId(existing.getId());
            hotelForm.setName(existing.getName());
            hotelForm.setCity(existing.getCity());
            hotelForm.setAddress(existing.getAddress());
            hotelForm.setDescription(existing.getDescription());
            hotelForm.setStarRating(existing.getStarRating());
            hotelForm.setFacilities(existing.getFacilities());
            hotelForm.setImageUrl(existing.getImageUrl());
            hotelForm.setContactEmail(existing.getContactEmail());
            hotelForm.setContactPhone(existing.getContactPhone());
            hotelForm.setFeatured(existing.isFeatured());
        }

        List<Hotel> hotels = hotelService.getAllHotels();

        model.addAttribute("activeTab", editHotelId != null ? "hotels" : tab);
        model.addAttribute("totalCustomers", userService.countCustomers());
        model.addAttribute("totalHotels", hotelService.countHotels());
        model.addAttribute("totalRooms", hotelService.countRooms());
        model.addAttribute("availableRooms", hotelService.countAvailableRooms());
        model.addAttribute("totalBookings", bookingService.countAllBookings());
        model.addAttribute("paidRevenue", bookingService.getTotalPaidRevenue());
        model.addAttribute("expectedRevenue", bookingService.getExpectedActiveRevenue());

        model.addAttribute("hotels", hotels);
        model.addAttribute("rooms", hotelService.getAllRooms());
        model.addAttribute("bookings", bookingService.getAllBookings());
        model.addAttribute("customers", userService.getAllCustomers());
        model.addAttribute("hotelForm", hotelForm);
        model.addAttribute("roomForm", new RoomFormRequest());
        model.addAttribute("activeNav", "admin");
        return "admin/dashboard";
    }

    @PostMapping("/hotels/save")
    public String saveHotel(
            @Valid @ModelAttribute("hotelForm") HotelFormRequest hotelForm,
            BindingResult bindingResult,
            RedirectAttributes redirectAttributes
    ) {
        if (bindingResult.hasErrors()) {
            redirectAttributes.addFlashAttribute("errorMessage", "Please complete all required hotel fields.");
            return "redirect:/admin?tab=hotels";
        }
        Hotel saved = hotelService.saveOrUpdateHotel(hotelForm);
        redirectAttributes.addFlashAttribute(
                "successMessage",
                (hotelForm.getId() != null ? "Updated hotel: " : "Added new hotel: ") + saved.getName()
        );
        return "redirect:/admin?tab=hotels";
    }

    @PostMapping("/hotels/{id}/delete")
    public String deleteHotel(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        hotelService.deleteHotel(id);
        redirectAttributes.addFlashAttribute("successMessage", "Hotel deleted successfully.");
        return "redirect:/admin?tab=hotels";
    }

    @PostMapping("/rooms/add")
    public String addRoom(
            @Valid @ModelAttribute("roomForm") RoomFormRequest roomForm,
            BindingResult bindingResult,
            RedirectAttributes redirectAttributes
    ) {
        if (bindingResult.hasErrors()) {
            redirectAttributes.addFlashAttribute("errorMessage", "Please provide valid room details and price.");
            return "redirect:/admin?tab=rooms";
        }
        hotelService.addRoom(roomForm);
        redirectAttributes.addFlashAttribute("successMessage", "New room added successfully.");
        return "redirect:/admin?tab=rooms";
    }

    @PostMapping("/rooms/{id}/update")
    public String updateRoom(
            @PathVariable Long id,
            @RequestParam BigDecimal pricePerNight,
            @RequestParam int totalUnits,
            RedirectAttributes redirectAttributes
    ) {
        try {
            hotelService.updateRoomPriceAndUnits(id, pricePerNight, totalUnits);
            redirectAttributes.addFlashAttribute("successMessage", "Room pricing and inventory updated.");
        } catch (IllegalArgumentException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
        }
        return "redirect:/admin?tab=rooms";
    }

    @PostMapping("/rooms/{id}/toggle-availability")
    public String toggleRoomAvailability(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        hotelService.toggleRoomAvailability(id);
        redirectAttributes.addFlashAttribute("successMessage", "Room availability status updated.");
        return "redirect:/admin?tab=rooms";
    }

    @PostMapping("/bookings/{id}/approve")
    public String approveBooking(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        try {
            bookingService.approveBookingByAdmin(id);
            redirectAttributes.addFlashAttribute("successMessage", "Booking approved.");
        } catch (RuntimeException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
        }
        return "redirect:/admin?tab=bookings";
    }

    @PostMapping("/bookings/{id}/cancel")
    public String adminCancelBooking(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        var booking = bookingService.getBookingById(id);
        if (booking.getStatus() != BookingStatus.CANCELLED) {
            bookingService.cancelBooking(id, booking.getUser());
        }
        redirectAttributes.addFlashAttribute("successMessage", "Booking cancelled.");
        return "redirect:/admin?tab=bookings";
    }

    @PostMapping("/customers/{id}/update")
    public String updateCustomer(
            @PathVariable Long id,
            @RequestParam String fullName,
            @RequestParam String phone,
            @RequestParam(required = false) String address,
            RedirectAttributes redirectAttributes
    ) {
        userService.updateCustomerByAdmin(id, fullName, phone, address);
        redirectAttributes.addFlashAttribute("successMessage", "Customer record updated.");
        return "redirect:/admin?tab=customers";
    }

    @PostMapping("/customers/{id}/toggle")
    public String toggleCustomerStatus(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        try {
            userService.toggleUserEnabled(id);
            redirectAttributes.addFlashAttribute("successMessage", "Customer account status updated.");
        } catch (IllegalArgumentException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
        }
        return "redirect:/admin?tab=customers";
    }
}
