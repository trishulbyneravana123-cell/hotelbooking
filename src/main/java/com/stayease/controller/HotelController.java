package com.stayease.controller;

import com.stayease.dto.ReviewFormRequest;
import com.stayease.model.Hotel;
import com.stayease.model.Room;
import com.stayease.model.User;
import com.stayease.service.BookingService;
import com.stayease.service.HotelService;
import com.stayease.service.UserService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
public class HotelController {

    private final HotelService hotelService;
    private final BookingService bookingService;
    private final UserService userService;

    public HotelController(HotelService hotelService, BookingService bookingService, UserService userService) {
        this.hotelService = hotelService;
        this.bookingService = bookingService;
        this.userService = userService;
    }

    @GetMapping("/hotels")
    public String listHotels(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Integer minStars,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String facility,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
            @RequestParam(required = false, defaultValue = "2") Integer guests,
            @RequestParam(required = false, defaultValue = "1") Integer rooms,
            Model model
    ) {
        LocalDate effectiveCheckIn = checkIn != null ? checkIn : LocalDate.now().plusDays(1);
        LocalDate effectiveCheckOut = (checkOut != null && checkOut.isAfter(effectiveCheckIn))
                ? checkOut
                : effectiveCheckIn.plusDays(2);

        List<Hotel> hotels = hotelService.searchHotels(keyword, city, minStars, maxPrice, facility);

        model.addAttribute("hotels", hotels);
        model.addAttribute("cities", hotelService.getAllCities());
        model.addAttribute("keyword", keyword);
        model.addAttribute("selectedCity", city);
        model.addAttribute("selectedStars", minStars);
        model.addAttribute("maxPrice", maxPrice);
        model.addAttribute("selectedFacility", facility);
        model.addAttribute("checkIn", effectiveCheckIn);
        model.addAttribute("checkOut", effectiveCheckOut);
        model.addAttribute("guests", guests);
        model.addAttribute("numRooms", rooms);
        model.addAttribute("activeNav", "hotels");
        return "hotels/list";
    }

    @GetMapping("/hotels/{id}")
    public String hotelDetails(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
            @RequestParam(required = false, defaultValue = "2") Integer guests,
            @RequestParam(required = false, defaultValue = "1") Integer rooms,
            Model model
    ) {
        Hotel hotel = hotelService.getHotelById(id);
        LocalDate effectiveCheckIn = checkIn != null ? checkIn : LocalDate.now().plusDays(1);
        LocalDate effectiveCheckOut = (checkOut != null && checkOut.isAfter(effectiveCheckIn))
                ? checkOut
                : effectiveCheckIn.plusDays(2);

        Map<Long, Integer> availableUnitsMap = new HashMap<>();
        for (Room room : hotel.getRooms()) {
            int avail = bookingService.getAvailableUnits(room.getId(), effectiveCheckIn, effectiveCheckOut);
            availableUnitsMap.put(room.getId(), avail);
        }

        model.addAttribute("hotel", hotel);
        model.addAttribute("reviews", hotelService.getHotelReviews(id));
        model.addAttribute("availableUnitsMap", availableUnitsMap);
        model.addAttribute("checkIn", effectiveCheckIn);
        model.addAttribute("checkOut", effectiveCheckOut);
        model.addAttribute("guests", guests);
        model.addAttribute("numRooms", rooms);
        model.addAttribute("reviewForm", new ReviewFormRequest());
        model.addAttribute("activeNav", "hotels");
        return "hotels/detail";
    }

    @PostMapping("/hotels/{id}/reviews")
    public String addReview(
            @PathVariable Long id,
            Authentication authentication,
            @Valid @ModelAttribute("reviewForm") ReviewFormRequest reviewForm,
            BindingResult bindingResult,
            RedirectAttributes redirectAttributes
    ) {
        if (bindingResult.hasErrors()) {
            redirectAttributes.addFlashAttribute("errorMessage", "Please fill in your rating, headline, and review comment.");
            return "redirect:/hotels/" + id + "#reviews";
        }
        User user = userService.getByEmail(authentication.getName());
        hotelService.addReview(id, user, reviewForm);
        redirectAttributes.addFlashAttribute("successMessage", "Thank you! Your guest review has been published.");
        return "redirect:/hotels/" + id + "#reviews";
    }

    @GetMapping("/rooms")
    public String listRooms(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String roomType,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer minGuests,
            @RequestParam(required = false, defaultValue = "true") boolean onlyAvailable,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
            Model model
    ) {
        LocalDate effectiveCheckIn = checkIn != null ? checkIn : LocalDate.now().plusDays(1);
        LocalDate effectiveCheckOut = (checkOut != null && checkOut.isAfter(effectiveCheckIn))
                ? checkOut
                : effectiveCheckIn.plusDays(2);

        List<Room> rooms = hotelService.filterRooms(city, roomType, maxPrice, minGuests, onlyAvailable);
        Map<Long, Integer> availableUnitsMap = new HashMap<>();
        for (Room r : rooms) {
            availableUnitsMap.put(r.getId(), bookingService.getAvailableUnits(r.getId(), effectiveCheckIn, effectiveCheckOut));
        }

        model.addAttribute("rooms", rooms);
        model.addAttribute("availableUnitsMap", availableUnitsMap);
        model.addAttribute("cities", hotelService.getAllCities());
        model.addAttribute("selectedCity", city);
        model.addAttribute("selectedRoomType", roomType);
        model.addAttribute("maxPrice", maxPrice);
        model.addAttribute("minGuests", minGuests);
        model.addAttribute("onlyAvailable", onlyAvailable);
        model.addAttribute("checkIn", effectiveCheckIn);
        model.addAttribute("checkOut", effectiveCheckOut);
        model.addAttribute("activeNav", "rooms");
        return "rooms/list";
    }
}
