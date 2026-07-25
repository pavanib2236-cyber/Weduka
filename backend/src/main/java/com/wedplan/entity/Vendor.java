package com.wedplan.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "vendors")
public class Vendor {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;

    private String businessName;
    private String category; // photographer, caterer, decorator, venue, makeup, etc.
    private String city;
    private String portfolioUrl;
    private String imageUrl;
    private boolean verified = false;
    private Double rating = 0.0;
    
    @Column(length = 2000)
    private String description;
    
    private Integer yearsOfExperience;
    private String contactPhone;
    private String contactEmail;
    private String instagramUrl;
    private String facebookUrl;
    private String address;
}