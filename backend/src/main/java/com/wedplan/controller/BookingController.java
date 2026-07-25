package com.wedplan.controller;

import com.wedplan.entity.Booking;
import com.wedplan.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.time.LocalDate;

import org.springframework.security.core.context.SecurityContextHolder;
import com.wedplan.entity.User;
import com.wedplan.repository.UserRepository;

@RestController
@RequestMapping("/api/booking")
@CrossOrigin(origins = "http://localhost:3000")
public class BookingController {

    private final BookingService bookingService;
    private final UserRepository userRepository;

    public BookingController(BookingService bookingService, UserRepository userRepository) {
        this.bookingService = bookingService;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping
    public ResponseEntity<Booking> createBooking(@RequestBody Booking booking) {
        return ResponseEntity.ok(bookingService.createBooking(booking));
    }

    @GetMapping
    public ResponseEntity<List<Booking>> getAllBookings() {
        User user = getCurrentUser();
        return ResponseEntity.ok(bookingService.getBookingsByCustomerId(user.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Booking> getBookingById(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getBookingById(id));
    }

    @GetMapping("/wedding/{weddingId}")
    public ResponseEntity<List<Booking>> getBookingsByWeddingId(@PathVariable Long weddingId) {
        return ResponseEntity.ok(bookingService.getBookingsByWeddingId(weddingId));
    }

    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<Booking>> getBookingsByVendorId(@PathVariable Long vendorId) {
        return ResponseEntity.ok(bookingService.getBookingsByVendorId(vendorId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Booking> updateBookingStatus(@PathVariable Long id, @RequestParam String status) {
        return ResponseEntity.ok(bookingService.updateBookingStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBooking(@PathVariable Long id) {
        bookingService.deleteBooking(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/service/{serviceId}/booked-dates")
    public ResponseEntity<List<LocalDate>> getBookedDatesForService(@PathVariable Long serviceId) {
        return ResponseEntity.ok(bookingService.getBookedDatesForService(serviceId));
    }
}
