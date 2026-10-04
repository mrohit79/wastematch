package com.wastematch.dto;

import com.wastematch.entity.Category;
import com.wastematch.entity.Condition;
import com.wastematch.entity.OfferType;
import com.wastematch.entity.RentalPeriod;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record MaterialRequest(
        @NotBlank String name,
        @NotNull Category category,
        String description,
        @Min(1) Integer quantity,
        @NotBlank String unit,
        @NotNull Condition condition,
        @NotBlank String location,
        @NotBlank String pickupPreference,
        @NotNull OfferType offerType,
        BigDecimal amount,
        RentalPeriod rentalPeriod,
        String imageUrl
) {}
