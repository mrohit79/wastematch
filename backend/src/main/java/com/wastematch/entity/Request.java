package com.wastematch.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "requests", indexes = {
        @Index(name = "idx_request_material", columnList = "material_id"),
        @Index(name = "idx_request_requester", columnList = "requester_id"),
        @Index(name = "idx_request_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Request {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "material_id", nullable = false)
    private Material material;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    private User requester;

    @Min(1)
    @Column(nullable = false)
    private Integer quantity;

    @Enumerated(EnumType.STRING)
    @Column
    private FulfillmentType fulfillmentType;

    @Column(length = 500)
    private String fulfillmentDetails;

    @Min(1)
    private Integer rentalDuration;

    @Enumerated(EnumType.STRING)
    private RentalPeriod rentalPeriod;

    @Column(precision = 12, scale = 2)
    private BigDecimal totalAmount;

    private Instant dueAt;

    private Instant returnRequestedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private RequestStatus status = RequestStatus.REQUESTED;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
