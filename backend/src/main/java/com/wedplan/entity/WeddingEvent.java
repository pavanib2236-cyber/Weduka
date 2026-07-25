package com.wedplan.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "wedding_events")
public class WeddingEvent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "wedding_id")
    private Wedding wedding;

    private String eventType; // ENGAGEMENT, HALDI, MEHENDI, SANGEET, WEDDING, RECEPTION
    private LocalDateTime eventDateTime;
    private String venue;
}