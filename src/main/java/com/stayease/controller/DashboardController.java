package com.stayease.controller;

import com.stayease.model.Booking;
import com.stayease.model.BookingStatus;
import com.stayease.model.User;
import com.stayease.service.BookingService;
import com.stayease.service.UserService;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Controller
public class DashboardController {

    private final BookingService bookingService;
    private final UserService userService;

    public DashboardController(BookingService bookingService, UserService userService) {
        this.bookingService = bookingService;
        this.userService = userService;
    }

    @GetMapping("/dashboard")
    public String customerDashboard(Authentication authentication, Model model) {
        User user = userService.getByEmail(authentication.getName());
        List<Booking> allBookings = bookingService.getUserBookings(user.getId());
        LocalDate today = LocalDate.now();

        List<Booking> upcomingBookings = allBookings.stream()
                .filter(b -> b.getStatus() != BookingStatus.CANCELLED && !b.getCheckOutDate().isBefore(today))
                .toList();

        List<Booking> historyBookings = allBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.CANCELLED || b.getCheckOutDate().isBefore(today))
                .toList();

        BigDecimal totalSpent = allBookings.stream()
                .filter(b -> b.getStatus() != BookingStatus.CANCELLED)
                .map(Booking::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        model.addAttribute("user", user);
        model.addAttribute("allBookings", allBookings);
        model.addAttribute("upcomingBookings", upcomingBookings);
        model.addAttribute("historyBookings", historyBookings);
        model.addAttribute("totalSpent", totalSpent);
        model.addAttribute("activeNav", "dashboard");
        return "dashboard/customer";
    }
}
