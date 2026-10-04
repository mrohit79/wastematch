package com.wastematch.dto;

import com.wastematch.entity.Material;
import com.wastematch.entity.OfferType;
import com.wastematch.entity.RentalPeriod;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record MaterialResponse(
        Long id,
        Long ownerId,
        String ownerName,
        String name,
        String category,
        String description,
        Integer quantity,
        String unit,
        String condition,
        String location,
        String pickupPreference,
        String offerType,
        BigDecimal amount,
        String rentalPeriod,
        String imageUrl,
        String status,
        Instant createdAt,
        Instant updatedAt,
        List<String> possibleUses
) {
    public static MaterialResponse from(Material m, List<String> possibleUses) {
        return new MaterialResponse(
                m.getId(),
                m.getOwner().getId(),
                m.getOwner().getName(),
                m.getName(),
                m.getCategory().name(),
                m.getDescription(),
                m.getQuantity(),
                m.getUnit(),
                m.getCondition().name(),
                m.getLocation(),
                m.getPickupPreference(),
                m.getOfferType() == OfferType.FREE ? "FREE" : "BORROW",
                m.getAmount(),
                rentalPeriodName(m),
                m.getImageUrl(),
                m.getStatus().name(),
                m.getCreatedAt(),
                m.getUpdatedAt(),
                possibleUses
        );
    }

    private static String rentalPeriodName(Material material) {
        if (material.getOfferType() == OfferType.FREE) return null;
        RentalPeriod period = material.getRentalPeriod() == null ? RentalPeriod.DAY : material.getRentalPeriod();
        return period.name();
    }
}
