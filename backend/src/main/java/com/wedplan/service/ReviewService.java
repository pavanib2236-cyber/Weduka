package com.wedplan.service;

import com.wedplan.entity.Review;
import com.wedplan.exception.ResourceNotFoundException;
import com.wedplan.repository.ReviewRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ReviewService {
    private final ReviewRepository repository;
    public ReviewService(ReviewRepository repository) { this.repository = repository; }

    public Review createReview(Review r) { return repository.save(r); }

    public Review getReviewById(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Review not found"));
    }

    public Review getReviewByBookingId(Long id) {
        return repository.findByBookingId(id).orElseThrow(() -> new ResourceNotFoundException("Review not found"));
    }

    public Review updateReview(Long id, Review details) {
        Review r = getReviewById(id);
        r.setRating(details.getRating());
        r.setComment(details.getComment());
        return repository.save(r);
    }

    public void deleteReview(Long id) { repository.delete(getReviewById(id)); }

    public List<Review> getAllReviews() { return repository.findAll(); }
}