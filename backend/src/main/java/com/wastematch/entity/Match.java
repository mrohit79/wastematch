package com.wastematch.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "matches", indexes = {
        @Index(name = "idx_match_requirement", columnList = "requirement_id"),
        @Index(name = "idx_match_material", columnList = "material_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Match {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requirement_id", nullable = false)
    private Requirement requirement;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "material_id", nullable = false)
    private Material material;

    @Column(nullable = false)
    private Integer score;

    @Column(nullable = false)
    private Boolean materialCompatible;

    @Column(nullable = false)
    private Boolean quantityAvailable;

    @Column(nullable = false)
    private Boolean conditionSuitable;

    @Column(nullable = false)
    private Boolean nearby;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }
}
