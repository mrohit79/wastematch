package com.wastematch.dto;

import com.wastematch.entity.Request;

import java.math.BigDecimal;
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
        String offerType,
        Integer rentalDuration,
        String rentalPeriod,
        BigDecimal totalAmount,
        Instant dueAt,
        String fulfillmentType,
        String fulfillmentDetails,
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
                r.getMaterial().getOfferType() == com.wastematch.entity.OfferType.FREE ? "FREE" : "BORROW",
                r.getRentalDuration(),
                r.getRentalPeriod() == null ? null : r.getRentalPeriod().name(),
                r.getTotalAmount(),
                r.getDueAt(),
                r.getFulfillmentType() == null ? "MEETUP" : r.getFulfillmentType().name(),
                r.getFulfillmentDetails() == null ? "" : r.getFulfillmentDetails(),
                responseStatus(r),
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }

    private static String responseStatus(Request request) {
        if (request.getMaterial().getOfferType() == com.wastematch.entity.OfferType.FREE) {
            return request.getStatus().name();
        }
        return switch (request.getStatus()) {
            case REQUESTED, DECLINED -> request.getStatus().name();
            case ACCEPTED -> request.getReturnRequestedAt() == null ? "BORROWED" : "RETURN_REQUESTED";
            case COMPLETED -> "RETURNED";
        };
    }
}
