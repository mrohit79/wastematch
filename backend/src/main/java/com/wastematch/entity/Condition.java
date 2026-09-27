package com.wastematch.entity;

/**
 * Ordered worst-to-best so ordinal comparisons work for
 * "minimum condition" checks in the matching algorithm.
 */
public enum Condition {
    USED,
    GOOD,
    LIKE_NEW,
    NEW
}
