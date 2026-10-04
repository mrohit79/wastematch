package com.wastematch.entity;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum OfferType {
    FREE,
    SET_AMOUNT;

    @JsonCreator
    public static OfferType fromApiValue(String value) {
        if ("BORROW".equalsIgnoreCase(value)) return SET_AMOUNT;
        return valueOf(value);
    }

    @JsonValue
    public String toApiValue() {
        return this == SET_AMOUNT ? "BORROW" : "FREE";
    }
}
