package com.stayease;

import com.stayease.dto.BookingFormRequest;
import com.stayease.dto.PaymentFormRequest;
import com.stayease.dto.RegistrationRequest;
import com.stayease.exception.BookingException;
import com.stayease.model.*;
import com.stayease.repository.RoomRepository;
import com.stayease.service.BookingService;
import com.stayease.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class StayEaseIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserService userService;

    @Autowired
    private BookingService bookingService;

    @Autowired
    private RoomRepository roomRepository;

    @Test
    void publicPagesRenderSuccessfully() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(view().name("index"));

        mockMvc.perform(get("/hotels").param("city", "Goa"))
                .andExpect(status().isOk())
                .andExpect(view().name("hotels/list"));

        mockMvc.perform(get("/rooms"))
                .andExpect(status().isOk())
                .andExpect(view().name("rooms/list"));

        mockMvc.perform(get("/about")).andExpect(status().isOk());
        mockMvc.perform(get("/contact")).andExpect(status().isOk());
    }

    @Test
    void roleBasedAccessControlEnforced() throws Exception {
        mockMvc.perform(get("/dashboard"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrlPattern("**/login"));

        mockMvc.perform(get("/admin"))
                .andExpect(status().is3xxRedirection());
    }

    @Test
    @WithMockUser(username = "customer@stayease.com", roles = "CUSTOMER")
    void customerCanViewDashboardProfileAndBookingPages() throws Exception {
        mockMvc.perform(get("/dashboard"))
                .andExpect(status().isOk())
                .andExpect(view().name("dashboard/customer"));

        mockMvc.perform(get("/profile"))
                .andExpect(status().isOk())
                .andExpect(view().name("auth/profile"));

        Room room = roomRepository.findAll().get(0);
        mockMvc.perform(get("/hotels/" + room.getHotel().getId()))
                .andExpect(status().isOk())
                .andExpect(view().name("hotels/detail"));

        mockMvc.perform(get("/bookings/new").param("roomId", room.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(view().name("bookings/create"));

        mockMvc.perform(get("/admin"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@stayease.com", roles = "ADMIN")
    void adminCanAccessAllAdminTabs() throws Exception {
        for (String tab : new String[]{"overview", "hotels", "rooms", "bookings", "customers"}) {
            mockMvc.perform(get("/admin").param("tab", tab))
                    .andExpect(status().isOk())
                    .andExpect(view().name("admin/dashboard"));
        }
    }

    @Test
    void customerRegistrationHashesPasswordAndPreventsDuplicates() {
        RegistrationRequest req = new RegistrationRequest();
        req.setFullName("Yashu Kumar");
        req.setEmail("yashu@stayease-test.com");
        req.setPhone("+91 99887 76655");
        req.setAddress("Bengaluru");
        req.setPassword("secret123");
        req.setConfirmPassword("secret123");

        User created = userService.registerCustomer(req);
        assertThat(created.getId()).isNotNull();
        assertThat(created.getPassword()).isNotEqualTo("secret123");
        assertThat(created.getRole()).isEqualTo(Role.CUSTOMER);

        assertThatThrownBy(() -> userService.registerCustomer(req))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void bookingPreventsDoubleBookingAndSimulatedPaymentConfirms() {
        User customer = userService.getByEmail("customer@stayease.com");
        Room room = roomRepository.findAll().stream()
                .filter(r -> r.getTotalUnits() == 2)
                .findFirst()
                .orElseThrow();

        LocalDate checkIn = LocalDate.now().plusDays(40);
        LocalDate checkOut = checkIn.plusDays(3);

        BookingFormRequest req1 = new BookingFormRequest();
        req1.setRoomId(room.getId());
        req1.setCustomerName(customer.getFullName());
        req1.setCustomerEmail(customer.getEmail());
        req1.setCustomerPhone(customer.getPhone());
        req1.setCheckInDate(checkIn);
        req1.setCheckOutDate(checkOut);
        req1.setNumGuests(2);
        req1.setNumRooms(2); // takes all 2 units

        Booking booking = bookingService.createBooking(customer, req1);
        assertThat(booking.getBookingCode()).startsWith("SE-");
        assertThat(booking.getNumNights()).isEqualTo(3);
        assertThat(booking.getTotalPrice()).isGreaterThan(BigDecimal.ZERO);
        assertThat(booking.getStatus()).isEqualTo(BookingStatus.PENDING_PAYMENT);

        // Overlapping booking for same room & dates must fail
        BookingFormRequest overlap = new BookingFormRequest();
        overlap.setRoomId(room.getId());
        overlap.setCustomerName(customer.getFullName());
        overlap.setCustomerEmail(customer.getEmail());
        overlap.setCustomerPhone(customer.getPhone());
        overlap.setCheckInDate(checkIn.plusDays(1));
        overlap.setCheckOutDate(checkOut.plusDays(1));
        overlap.setNumGuests(1);
        overlap.setNumRooms(1);

        assertThatThrownBy(() -> bookingService.createBooking(customer, overlap))
                .isInstanceOf(BookingException.class);

        // Simulated Card Payment confirms booking
        PaymentFormRequest payReq = new PaymentFormRequest();
        payReq.setPaymentMethod(PaymentMethod.SIMULATED_CARD);
        payReq.setCardHolderName("Aarav Sharma");
        payReq.setCardNumber("4532110088214242");
        Booking confirmed = bookingService.processSimulatedPayment(booking.getId(), customer, payReq);
        assertThat(confirmed.getStatus()).isEqualTo(BookingStatus.CONFIRMED);
        assertThat(confirmed.getPayment().getPaymentStatus()).isEqualTo(PaymentStatus.PAID);

        // Cancelling refunds payment and frees inventory for overlapping booking
        Booking cancelled = bookingService.cancelBooking(confirmed.getId(), customer);
        assertThat(cancelled.getStatus()).isEqualTo(BookingStatus.CANCELLED);
        assertThat(cancelled.getPayment().getPaymentStatus()).isEqualTo(PaymentStatus.REFUNDED);

        Booking rebooked = bookingService.createBooking(customer, overlap);
        assertThat(rebooked.getId()).isNotNull();
    }

    @Test
    void availabilityEndpointReturnsPricingJson() throws Exception {
        Room room = roomRepository.findAll().get(0);
        LocalDate checkIn = LocalDate.now().plusDays(60);
        LocalDate checkOut = checkIn.plusDays(2);

        mockMvc.perform(get("/api/availability")
                        .param("roomId", room.getId().toString())
                        .param("checkIn", checkIn.toString())
                        .param("checkOut", checkOut.toString())
                        .param("numRooms", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true))
                .andExpect(jsonPath("$.nights").value(2));
    }
}
