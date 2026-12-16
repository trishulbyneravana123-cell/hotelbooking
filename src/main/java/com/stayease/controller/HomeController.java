package com.stayease.controller;

import com.stayease.service.HotelService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.LocalDate;

@Controller
public class HomeController {

    private final HotelService hotelService;

    public HomeController(HotelService hotelService) {
        this.hotelService = hotelService;
    }

    @GetMapping("/")
    public String home(Model model) {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        model.addAttribute("featuredHotels", hotelService.getFeaturedHotels());
        model.addAttribute("reviews", hotelService.getLatestReviews());
        model.addAttribute("cities", hotelService.getAllCities());
        model.addAttribute("defaultCheckIn", tomorrow);
        model.addAttribute("defaultCheckOut", tomorrow.plusDays(2));
        model.addAttribute("activeNav", "home");
        return "index";
    }

    @GetMapping("/about")
    public String about(Model model) {
        model.addAttribute("totalHotels", hotelService.countHotels());
        model.addAttribute("totalRooms", hotelService.countRooms());
        model.addAttribute("activeNav", "about");
        return "about";
    }

    @GetMapping("/contact")
    public String contact(Model model) {
        model.addAttribute("activeNav", "contact");
        return "contact";
    }

    @PostMapping("/contact")
    public String submitContact(
            @RequestParam String name,
            @RequestParam String email,
            @RequestParam String subject,
            @RequestParam String message,
            RedirectAttributes redirectAttributes
    ) {
        redirectAttributes.addFlashAttribute(
                "successMessage",
                "Thank you, " + name + "! Your inquiry regarding \"" + subject + "\" has been received by our concierge team."
        );
        return "redirect:/contact";
    }
}
