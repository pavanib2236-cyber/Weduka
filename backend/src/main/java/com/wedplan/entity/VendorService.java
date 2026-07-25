package com.wedplan.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Entity
@Table(name = "vendor_services")
public class VendorService {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "vendor_id")
    private Vendor vendor;

    private String serviceName;
    private String category;
    private BigDecimal price;
    private String description;
    private String imageUrl;
    
    @Column(columnDefinition = "boolean default true")
    private Boolean active = true;
}