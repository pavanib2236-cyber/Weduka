package com.wedplan.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "guests")
public class Guest {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "wedding_id")
    private Wedding wedding;

    private String name;
    private String contact;
    private String rsvpStatus; // PENDING, ACCEPTED, DECLINED
}