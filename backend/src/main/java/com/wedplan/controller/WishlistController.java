package com.wedplan.controller;

import com.wedplan.entity.Wishlist;
import com.wedplan.service.WishlistService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {
    
    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @PostMapping
    public ResponseEntity<?> addToWishlist(@RequestBody Wishlist wishlist) {
        try {
            return ResponseEntity.ok(wishlistService.addToWishlist(wishlist));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/customer/{id}")
    public ResponseEntity<List<Wishlist>> getCustomerWishlist(@PathVariable Long id) {
        return ResponseEntity.ok(wishlistService.getWishlistByCustomerId(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Boolean>> removeFromWishlist(@PathVariable Long id) {
        wishlistService.removeFromWishlist(id);
        return ResponseEntity.ok(Map.of("deleted", true));
    }
}