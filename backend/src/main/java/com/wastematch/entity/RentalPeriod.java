package com.wastematch.entity;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

public enum RentalPeriod {
    HOUR,
    DAY,
    WEEK;

    public Instant dueAt(Instant start, int duration) {
        return switch (this) {
            case HOUR -> start.plus(duration, ChronoUnit.HOURS);
            case DAY -> start.plus(duration, ChronoUnit.DAYS);
            case WEEK -> start.plus(duration * 7L, ChronoUnit.DAYS);
        };
    }
}