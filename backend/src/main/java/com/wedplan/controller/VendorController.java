package com.wedplan.controller;

import com.wedplan.entity.Vendor;
import com.wedplan.service.VendorProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vendor")
@CrossOrigin(origins = "http://localhost:3000")
public class VendorController {

    private final VendorProfileService vendorProfileService;
    private final com.wedplan.repository.VendorServiceRepository vendorServiceRepository;

    public VendorController(VendorProfileService vendorProfileService, com.wedplan.repository.VendorServiceRepository vendorServiceRepository) {
        this.vendorProfileService = vendorProfileService;
        this.vendorServiceRepository = vendorServiceRepository;
    }

    @GetMapping("/{id}/services")
    public ResponseEntity<List<com.wedplan.entity.VendorService>> getVendorServices(@PathVariable Long id) {
        return ResponseEntity.ok(vendorServiceRepository.findByVendorId(id));
    }

    @PostMapping("/service")
    public ResponseEntity<com.wedplan.entity.VendorService> addVendorService(@RequestBody com.wedplan.entity.VendorService vendorService) {
        return ResponseEntity.ok(vendorServiceRepository.save(vendorService));
    }

    @PutMapping("/service/{id}")
    public ResponseEntity<com.wedplan.entity.VendorService> updateVendorService(@PathVariable Long id, @RequestBody com.wedplan.entity.VendorService vendorServiceDetails) {
        com.wedplan.entity.VendorService existingService = vendorServiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Service not found"));
        
        existingService.setServiceName(vendorServiceDetails.getServiceName());
        existingService.setPrice(vendorServiceDetails.getPrice());
        existingService.setDescription(vendorServiceDetails.getDescription());
        if (vendorServiceDetails.getImageUrl() != null && !vendorServiceDetails.getImageUrl().isEmpty()) {
            existingService.setImageUrl(vendorServiceDetails.getImageUrl());
        }
        
        return ResponseEntity.ok(vendorServiceRepository.save(existingService));
    }

    @DeleteMapping("/service/{id}")
    public ResponseEntity<?> deleteVendorService(@PathVariable Long id) {
        try {
            vendorServiceRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.CONFLICT).body("Cannot delete service because it is already booked by a customer.");
        } catch (Exception e) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR).body("Error deleting service");
        }
    }

    @GetMapping
    public ResponseEntity<List<Vendor>> getAllVendors() {
        return ResponseEntity.ok(vendorProfileService.getAllVendors());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Vendor> getVendorById(@PathVariable Long id) {
        return ResponseEntity.ok(vendorProfileService.getVendorById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Vendor> getVendorByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(vendorProfileService.getVendorByUserId(userId));
    }

    @GetMapping("/search/category")
    public ResponseEntity<List<Vendor>> searchByCategory(@RequestParam String category) {
        return ResponseEntity.ok(vendorProfileService.getVendorsByCategory(category));
    }

    @GetMapping("/search/city")
    public ResponseEntity<List<Vendor>> searchByCity(@RequestParam String city) {
        return ResponseEntity.ok(vendorProfileService.getVendorsByCity(city));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Vendor>> searchByCategoryAndCity(@RequestParam String category, @RequestParam String city) {
        if (category != null && !category.isEmpty() && city != null && !city.isEmpty()) {
            return ResponseEntity.ok(vendorProfileService.getVendorsByCategoryAndCity(category, city));
        } else if (category != null && !category.isEmpty()) {
            return ResponseEntity.ok(vendorProfileService.getVendorsByCategory(category));
        } else if (city != null && !city.isEmpty()) {
            return ResponseEntity.ok(vendorProfileService.getVendorsByCity(city));
        }
        return ResponseEntity.ok(vendorProfileService.getAllVendors());
    }

    @PostMapping
    public ResponseEntity<Vendor> createVendor(@RequestBody Vendor vendor) {
        return ResponseEntity.ok(vendorProfileService.createVendor(vendor));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vendor> updateVendor(@PathVariable Long id, @RequestBody Vendor vendor) {
        return ResponseEntity.ok(vendorProfileService.updateVendor(id, vendor));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<Vendor> approveVendor(@PathVariable Long id) {
        return ResponseEntity.ok(vendorProfileService.approveVendor(id));
    }

    @PutMapping("/{id}/revoke")
    public ResponseEntity<Vendor> revokeVendor(@PathVariable Long id) {
        return ResponseEntity.ok(vendorProfileService.revokeVendor(id));
    }
}
