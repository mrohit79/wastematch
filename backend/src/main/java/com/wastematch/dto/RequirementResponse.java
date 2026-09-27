package com.wastematch.dto;

import com.wastematch.entity.Requirement;

import java.time.Instant;

public record RequirementResponse(
        Long id,
        Long userId,
        String material,
        String category,
        Integer quantity,
        String unit,
        String minimumCondition,
        String location,
        String description,
        Instant createdAt
) {
    public static RequirementResponse from(Requirement r) {
        return new RequirementResponse(
                r.getId(), r.getUser().getId(), r.getMaterial(), r.getCategory().name(),
                r.getQuantity(), r.getUnit(), r.getMinimumCondition().name(),
                r.getLocation(), r.getDescription(), r.getCreatedAt()
        );
    }
}
