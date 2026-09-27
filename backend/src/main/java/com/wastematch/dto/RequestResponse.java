package com.wastematch.dto;

import com.wastematch.entity.Request;

import java.time.Instant;

public record RequestResponse(
        Long id,
        Long materialId,
        String materialName,
        Long ownerId,
        String ownerName,
        Long requesterId,
        String requesterName,
        Integer quantity,
        String status,
        Instant createdAt,
        Instant updatedAt
) {
    public static RequestResponse from(Request r) {
        return new RequestResponse(
                r.getId(),
                r.getMaterial().getId(),
                r.getMaterial().getName(),
                r.getMaterial().getOwner().getId(),
                r.getMaterial().getOwner().getName(),
                r.getRequester().getId(),
                r.getRequester().getName(),
                r.getQuantity(),
                r.getStatus().name(),
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }
}
