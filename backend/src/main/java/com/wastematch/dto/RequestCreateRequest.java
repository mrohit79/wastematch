package com.wastematch.dto;

import com.wastematch.entity.FulfillmentType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateRequest(
        @NotNull Long materialId,
        @Min(1) Integer quantity,
        @Min(1) @Max(365) Integer rentalDuration,
        @NotNull FulfillmentType fulfillmentType,
        @NotBlank @Size(max = 500) String fulfillmentDetails
) {}
