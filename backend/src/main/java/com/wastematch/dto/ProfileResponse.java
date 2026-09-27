package com.wastematch.dto;

public record ProfileResponse(
        Long id,
        String name,
        String email,
        String userType,
        String location,
        long itemsGiven,
        long itemsReceived,
        long successfulExchanges
) {}
