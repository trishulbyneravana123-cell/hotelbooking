package com.stayease.service;

import com.stayease.dto.ProfileUpdateRequest;
import com.stayease.dto.RegistrationRequest;
import com.stayease.exception.ResourceNotFoundException;
import com.stayease.model.Role;
import com.stayease.model.User;
import com.stayease.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User registerCustomer(RegistrationRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.getEmail().trim())) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new IllegalArgumentException("Password and confirmation password do not match.");
        }

        User user = new User(
                request.getFullName().trim(),
                request.getEmail().trim().toLowerCase(),
                passwordEncoder.encode(request.getPassword()),
                request.getPhone().trim(),
                request.getAddress() != null ? request.getAddress().trim() : "",
                Role.CUSTOMER
        );
        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public User getByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
    }

    @Transactional(readOnly = true)
    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));
    }

    public User updateProfile(String email, ProfileUpdateRequest request) {
        User user = getByEmail(email);
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone().trim());
        user.setAddress(request.getAddress() != null ? request.getAddress().trim() : "");

        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            if (request.getNewPassword().length() < 6) {
                throw new IllegalArgumentException("New password must be at least 6 characters.");
            }
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }
        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<User> getAllCustomers() {
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.CUSTOMER);
    }

    public void toggleUserEnabled(Long userId) {
        User user = getById(userId);
        if (user.getRole() == Role.ADMIN) {
            throw new IllegalArgumentException("Administrator accounts cannot be disabled here.");
        }
        user.setEnabled(!user.isEnabled());
        userRepository.save(user);
    }

    public void updateCustomerByAdmin(Long userId, String fullName, String phone, String address) {
        User user = getById(userId);
        if (fullName != null && !fullName.isBlank()) {
            user.setFullName(fullName.trim());
        }
        if (phone != null && !phone.isBlank()) {
            user.setPhone(phone.trim());
        }
        user.setAddress(address != null ? address.trim() : "");
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public long countCustomers() {
        return userRepository.countByRole(Role.CUSTOMER);
    }
}
