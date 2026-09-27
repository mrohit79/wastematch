package com.wastematch.dto;

import com.wastematch.entity.Category;
import com.wastematch.entity.Condition;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RequirementRequest(
        @NotBlank String material,
        @NotNull Category category,
        @Min(1) Integer quantity,
        @NotBlank String unit,
        @NotNull Condition minimumCondition,
        @NotBlank String location,
        String description
) {}
