package com.stayease.controller;

import com.stayease.dto.ProfileUpdateRequest;
import com.stayease.dto.RegistrationRequest;
import com.stayease.model.User;
import com.stayease.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/login")
    public String loginPage(Model model) {
        model.addAttribute("activeNav", "login");
        return "auth/login";
    }

    @GetMapping("/register")
    public String registerForm(Model model) {
        model.addAttribute("registrationRequest", new RegistrationRequest());
        model.addAttribute("activeNav", "register");
        return "auth/register";
    }

    @PostMapping("/register")
    public String registerSubmit(
            @Valid @ModelAttribute("registrationRequest") RegistrationRequest request,
            BindingResult bindingResult,
            RedirectAttributes redirectAttributes,
            Model model
    ) {
        if (bindingResult.hasErrors()) {
            model.addAttribute("activeNav", "register");
            return "auth/register";
        }

        try {
            userService.registerCustomer(request);
            redirectAttributes.addFlashAttribute(
                    "successMessage",
                    "Account created successfully! Sign in with your email and password."
            );
            return "redirect:/login";
        } catch (IllegalArgumentException ex) {
            model.addAttribute("errorMessage", ex.getMessage());
            model.addAttribute("activeNav", "register");
            return "auth/register";
        }
    }

    @GetMapping("/profile")
    public String profilePage(Authentication authentication, Model model) {
        User user = userService.getByEmail(authentication.getName());
        ProfileUpdateRequest form = new ProfileUpdateRequest();
        form.setFullName(user.getFullName());
        form.setPhone(user.getPhone());
        form.setAddress(user.getAddress());

        model.addAttribute("user", user);
        model.addAttribute("profileRequest", form);
        model.addAttribute("activeNav", "dashboard");
        return "auth/profile";
    }

    @PostMapping("/profile")
    public String updateProfile(
            Authentication authentication,
            @Valid @ModelAttribute("profileRequest") ProfileUpdateRequest request,
            BindingResult bindingResult,
            RedirectAttributes redirectAttributes,
            Model model
    ) {
        User user = userService.getByEmail(authentication.getName());
        if (bindingResult.hasErrors()) {
            model.addAttribute("user", user);
            return "auth/profile";
        }

        try {
            userService.updateProfile(authentication.getName(), request);
            redirectAttributes.addFlashAttribute("successMessage", "Your profile details have been updated.");
            return "redirect:/profile";
        } catch (IllegalArgumentException ex) {
            model.addAttribute("user", user);
            model.addAttribute("errorMessage", ex.getMessage());
            return "auth/profile";
        }
    }
}
