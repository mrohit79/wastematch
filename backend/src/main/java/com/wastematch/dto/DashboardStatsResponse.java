package com.wastematch.dto;

public record DashboardStatsResponse(
        long activeListings,
        long requests,
        long completed,
        long saved
) {}
