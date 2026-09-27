package com.wastematch.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record RequestCreateRequest(
        @NotNull Long materialId,
        @Min(1) Integer quantity
) {}
