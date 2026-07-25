package com.wedplan.controller;

import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.context.SecurityContextHolder;
import com.wedplan.entity.User;
import com.wedplan.repository.UserRepository;

@RestController
@RequestMapping("/api/weddings")
public class WeddingController {

    private final com.wedplan.service.WeddingService weddingService;
    private final UserRepository userRepository;

    public WeddingController(com.wedplan.service.WeddingService weddingService, UserRepository userRepository) {
        this.weddingService = weddingService;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping
    public org.springframework.http.ResponseEntity<com.wedplan.entity.Wedding> createWedding(@RequestBody com.wedplan.entity.Wedding wedding) {
        User user = getCurrentUser();
        wedding.setCustomer(user);
        return org.springframework.http.ResponseEntity.ok(weddingService.createWedding(wedding));
    }

    @GetMapping
    public org.springframework.http.ResponseEntity<java.util.List<com.wedplan.entity.Wedding>> getAllWeddings() {
        User user = getCurrentUser();
        return org.springframework.http.ResponseEntity.ok(weddingService.getWeddingsByCustomerId(user.getId()));
    }

    @GetMapping("/admin")
    public org.springframework.http.ResponseEntity<java.util.List<com.wedplan.entity.Wedding>> getAllWeddingsForAdmin() {
        return org.springframework.http.ResponseEntity.ok(weddingService.getAllWeddings());
    }

    @GetMapping("/{id}")
    public org.springframework.http.ResponseEntity<com.wedplan.entity.Wedding> getWeddingById(@PathVariable Long id) {
        return org.springframework.http.ResponseEntity.ok(weddingService.getWeddingById(id));
    }

    @PutMapping("/{id}")
    public org.springframework.http.ResponseEntity<com.wedplan.entity.Wedding> updateWedding(@PathVariable Long id, @RequestBody com.wedplan.entity.Wedding weddingDetails) {
        return org.springframework.http.ResponseEntity.ok(weddingService.updateWedding(id, weddingDetails));
    }

    @DeleteMapping("/{id}")
    public org.springframework.http.ResponseEntity<java.util.Map<String, Boolean>> deleteWedding(@PathVariable Long id) {
        weddingService.deleteWedding(id);
        java.util.Map<String, Boolean> response = new java.util.HashMap<>();
        response.put("deleted", Boolean.TRUE);
        return org.springframework.http.ResponseEntity.ok(response);
    }
}