package com.wedplan.controller;

import com.wedplan.entity.Review;
import com.wedplan.entity.Booking;
import com.wedplan.entity.Vendor;
import com.wedplan.repository.ReviewRepository;
import com.wedplan.repository.BookingRepository;
import com.wedplan.repository.VendorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/review")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private VendorRepository vendorRepository;

    @PostMapping
    public ResponseEntity<?> addReview(@RequestBody Map<String, Object> payload) {
        Long bookingId = Long.valueOf(payload.get("bookingId").toString());
        Integer rating = Integer.valueOf(payload.get("rating").toString());
        String comment = (String) payload.get("comment");

        Booking booking = bookingRepository.findById(bookingId).orElse(null);
        if (booking == null) {
            return ResponseEntity.badRequest().body("Booking not found");
        }

        // Check if review already exists for this booking
        if (reviewRepository.findByBookingId(bookingId).isPresent()) {
            return ResponseEntity.badRequest().body("Review already exists for this booking");
        }

        Review review = new Review();
        review.setBooking(booking);
        review.setRating(rating);
        review.setComment(comment);
        reviewRepository.save(review);

        // Recalculate average rating for the vendor
        Vendor vendor = booking.getVendorService().getVendor();
        List<Review> vendorReviews = reviewRepository.findByBookingVendorServiceVendorId(vendor.getId());
        
        double avg = vendorReviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
        // Round to 1 decimal place
        avg = Math.round(avg * 10.0) / 10.0;
        
        vendor.setRating(avg);
        vendorRepository.save(vendor);

        return ResponseEntity.ok(review);
    }

    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<Review>> getReviewsByVendor(@PathVariable Long vendorId) {
        return ResponseEntity.ok(reviewRepository.findByBookingVendorServiceVendorId(vendorId));
    }
}