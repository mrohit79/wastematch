package com.wastematch.util;

import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Simple, explicit locality-proximity lookup for the Chennai localities used in the
 * demo data. This is intentionally rule-based (not geocoding) so the matching
 * algorithm never depends on external services or exposes exact addresses.
 */
public final class LocationProximity {

    // Localities grouped into rough zones. Same zone = "nearby".
    private static final Map<String, String> ZONE_OF = Map.ofEntries(
            Map.entry("pallavaram", "south-west"),
            Map.entry("tambaram", "south-west"),
            Map.entry("chromepet", "south-west"),
            Map.entry("porur", "west"),
            Map.entry("guindy", "central-south"),
            Map.entry("velachery", "south"),
            Map.entry("adyar", "south")
    );

    private LocationProximity() {}

    public static ProximityLevel levelBetween(String a, String b) {
        if (a == null || b == null) return ProximityLevel.DIFFERENT;
        String na = normalize(a);
        String nb = normalize(b);

        if (na.equals(nb)) return ProximityLevel.SAME;

        String zoneA = ZONE_OF.get(na);
        String zoneB = ZONE_OF.get(nb);

        if (zoneA != null && zoneA.equals(zoneB)) return ProximityLevel.NEARBY;

        return ProximityLevel.DIFFERENT;
    }

    private static String normalize(String location) {
        return location.trim().toLowerCase();
    }

    public enum ProximityLevel { SAME, NEARBY, DIFFERENT }
}
