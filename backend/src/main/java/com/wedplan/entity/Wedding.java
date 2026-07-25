package com.wedplan.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Entity
@Table(name = "weddings")
public class Wedding {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "customer_id")
    private User customer;

    private String title;
    private LocalDate weddingDate;
    private BigDecimal totalBudget;
    
    private String venue;
    private Integer expectedGuests;
    private String theme;
    
    @Column(length = 2000)
    private String story;
    
    private String status = "Planning";
}