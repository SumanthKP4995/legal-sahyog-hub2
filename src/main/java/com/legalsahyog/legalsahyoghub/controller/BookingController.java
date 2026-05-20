package com.legalsahyog.legalsahyoghub.controller;

import com.legalsahyog.legalsahyoghub.entity.Booking;
import com.legalsahyog.legalsahyoghub.entity.User;
import com.legalsahyog.legalsahyoghub.repository.BookingRepository;
import com.legalsahyog.legalsahyoghub.repository.UserRepository;
import com.legalsahyog.legalsahyoghub.security.JwtUtil;
import com.legalsahyog.legalsahyoghub.service.BookingService;
import com.legalsahyog.legalsahyoghub.service.ProviderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;

import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {
    
    @Autowired
    private BookingService bookingService;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private ProviderService providerService;

    /**
     * Helper method to get current user from JWT token
     */
    private Optional<User> getCurrentUser(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return Optional.empty();
        }

        try {
            String token = authHeader.substring(7);
            String email = jwtUtil.extractUsername(token);
            return userRepository.findByEmail(email);
        } catch (Exception e) {
            return Optional.empty();
        }
    }
    
    @GetMapping
    public ResponseEntity<List<Booking>> getAllBookings() {
        List<Booking> bookings = bookingService.getAllBookings();
        return ResponseEntity.ok(bookings);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Booking> getBookingById(@PathVariable @NonNull Long id) {
        return bookingService.getBookingById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/user")
    public ResponseEntity<List<Booking>> getUserBookings(HttpServletRequest request) {
        Optional<User> userOpt = getCurrentUser(request);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(401).build();
        }

        User user = userOpt.get();
        List<Booking> bookings = bookingRepository.findByUser(user);
        return ResponseEntity.ok(bookings);
    }
    
    @GetMapping("/provider")
    public ResponseEntity<List<Booking>> getProviderBookings(HttpServletRequest request) {
        try {
            // Get provider from JWT token
            String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).build();
            }

            String token = authHeader.substring(7);
            String email = jwtUtil.extractUsername(token);
            
            // Get provider by email
            Optional<com.legalsahyog.legalsahyoghub.entity.Provider> providerOpt = 
                providerService.getProviderByEmail(email);
            
            if (providerOpt.isEmpty()) {
                return ResponseEntity.status(401).build();
            }

            com.legalsahyog.legalsahyoghub.entity.Provider provider = providerOpt.get();
            List<Booking> bookings = bookingRepository.findByProvider(provider);
            return ResponseEntity.ok(bookings);
        } catch (Exception e) {
            return ResponseEntity.status(401).build();
        }
    }
    
    @GetMapping("/available-slots/{providerId}")
    public ResponseEntity<List<LocalTime>> getAvailableTimeSlots(
            @PathVariable Long providerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        try {
            List<LocalTime> slots = bookingService.getAvailableTimeSlots(providerId, date);
            return ResponseEntity.ok(slots);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Map<String, Object> bookingData) {
        try {
            Long userId = Long.valueOf(bookingData.get("userId").toString());
            Long providerId = Long.valueOf(bookingData.get("providerId").toString());
            Long serviceId = null;
            if (bookingData.get("serviceId") != null && !bookingData.get("serviceId").toString().equals("null") && !bookingData.get("serviceId").toString().isEmpty()) {
                try {
                    serviceId = Long.valueOf(bookingData.get("serviceId").toString());
                } catch (NumberFormatException e) {
                    // serviceId is null, which is fine
                    serviceId = null;
                }
            }
            LocalDate bookingDate = LocalDate.parse(bookingData.get("bookingDate").toString());
            LocalTime startTime = LocalTime.parse(bookingData.get("startTime").toString());
            LocalTime endTime = LocalTime.parse(bookingData.get("endTime").toString());
            String notes = bookingData.get("notes") != null ? bookingData.get("notes").toString() : "";
            
            // Validate required parameters (serviceId is optional now)
            if (userId == null || providerId == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "User ID and Provider ID are required"));
            }
            
            Booking booking = bookingService.createBooking(
                userId, providerId, serviceId, bookingDate, startTime, endTime, notes
            );
            
            return ResponseEntity.ok(booking);
        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("message", "Failed to create booking: " + e.getMessage()));
        }
    }
    
    @PutMapping("/{id}/confirm")
    public ResponseEntity<Booking> confirmBooking(@PathVariable @NonNull Long id) {
        try {
            Booking booking = bookingService.confirmBooking(id);
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}/complete")
    public ResponseEntity<Booking> completeBooking(@PathVariable @NonNull Long id) {
        try {
            Booking booking = bookingService.completeBooking(id);
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}/cancel")
    public ResponseEntity<Booking> cancelBooking(@PathVariable @NonNull Long id) {
        try {
            Booking booking = bookingService.cancelBooking(id);
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}/status")
    public ResponseEntity<Booking> updateBookingStatus(
            @PathVariable @NonNull Long id, 
            @RequestBody Map<String, String> statusData) {
        try {
            Booking.BookingStatus status = Booking.BookingStatus.valueOf(statusData.get("status"));
            Booking booking = bookingService.updateBookingStatus(id, status);
            return ResponseEntity.ok(booking);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBooking(@PathVariable @NonNull Long id) {
        try {
            bookingService.deleteBooking(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}

