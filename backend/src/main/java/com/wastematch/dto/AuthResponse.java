package com.wastematch.dto;

public record AuthResponse(
        String token,
        Long userId,
        String name,
        String email,
        String userType,
        String location
) {}
