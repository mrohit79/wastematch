package com.wastematch.dto;

import com.wastematch.entity.Notification;

import java.time.Instant;

public record NotificationResponse(
        Long id,
        String message,
        String type,
        boolean isRead,
        Instant createdAt
) {
    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(n.getId(), n.getMessage(), n.getType().name(), n.getIsRead(), n.getCreatedAt());
    }
}
