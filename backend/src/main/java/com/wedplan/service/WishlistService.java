package com.wedplan.service;

import com.wedplan.entity.Wishlist;
import com.wedplan.exception.ResourceNotFoundException;
import com.wedplan.repository.WishlistRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WishlistService {
    private final WishlistRepository repository;
    public WishlistService(WishlistRepository repository) { this.repository = repository; }

    public Wishlist addToWishlist(Wishlist w) {
        if (repository.findByCustomerIdAndVendorId(w.getCustomer().getId(), w.getVendor().getId()).isPresent()) {
            throw new RuntimeException("Already in wishlist");
        }
        return repository.save(w);
    }

    public List<Wishlist> getWishlistByCustomerId(Long id) { return repository.findByCustomerId(id); }

    public void removeFromWishlist(Long id) {
        repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Wishlist item not found"));
        repository.deleteById(id);
    }
}