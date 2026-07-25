package com.wedplan.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "bookings")
public class Booking {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "wedding_id")
    private Wedding wedding;

    @ManyToOne
    @JoinColumn(name = "vendor_service_id")
    private VendorService vendorService;

    private String status; // REQUESTED, ACCEPTED, REJECTED, CONFIRMED, COMPLETED, CANCELLED
    private LocalDateTime requestedAt;
    private String invoiceUrl;
}