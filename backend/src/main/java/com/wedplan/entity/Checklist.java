package com.wedplan.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "checklists")
public class Checklist {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "wedding_id")
    private Wedding wedding;

    private String taskName;
    private String description;
    private boolean completed;
}