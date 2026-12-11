package com.wastematch.service;

import com.wastematch.entity.Category;
import com.wastematch.entity.Condition;
import com.wastematch.entity.Material;
import com.wastematch.entity.Requirement;
import com.wastematch.util.LocationProximity;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.Set;

/**
 * Calculates a Smart Match score between a Requirement and a Material.
 *
 * Weighting (must total 100):
 *   Material compatibility  - 40%
 *   Quantity compatibility  - 25%
 *   Condition compatibility - 20%
 *   Location compatibility  - 15%
 */
@Component
public class MatchScoreCalculator {

    private static final double MATERIAL_WEIGHT = 0.40;
    private static final double QUANTITY_WEIGHT = 0.25;
    private static final double CONDITION_WEIGHT = 0.20;
    private static final double LOCATION_WEIGHT = 0.15;

    // Categories that are commonly interchangeable for reuse purposes.
    private static final Map<Category, Set<Category>> RELATED_CATEGORIES = Map.of(
            Category.WOOD, Set.of(Category.FURNITURE, Category.CONSTRUCTION_MATERIALS),
            Category.FURNITURE, Set.of(Category.WOOD),
            Category.CONSTRUCTION_MATERIALS, Set.of(Category.WOOD, Category.TILES, Category.METAL),
            Category.TILES, Set.of(Category.CONSTRUCTION_MATERIALS),
            Category.CARDBOARD_PACKAGING, Set.of(Category.OFFICE_SUPPLIES, Category.STATIONERY),
            Category.OFFICE_SUPPLIES, Set.of(Category.STATIONERY, Category.CARDBOARD_PACKAGING),
            Category.STATIONERY, Set.of(Category.OFFICE_SUPPLIES),
            Category.METAL, Set.of(Category.CONSTRUCTION_MATERIALS, Category.PLASTIC),
            Category.PLASTIC, Set.of(Category.METAL, Category.HOUSEHOLD),
            Category.HOUSEHOLD, Set.of(Category.PLASTIC, Category.FURNITURE)
    );

    public MatchResult calculate(Requirement requirement, Material material) {
        double materialScore = materialScore(requirement.getCategory(), material.getCategory());
        double quantityScore = quantityScore(requirement.getQuantity(), material.getQuantity());
        double conditionScore = conditionScore(requirement.getMinimumCondition(), material.getCondition());
        double locationScore = locationScore(requirement.getLocation(), material.getLocation());

        double total = materialScore * MATERIAL_WEIGHT
                + quantityScore * QUANTITY_WEIGHT
                + conditionScore * CONDITION_WEIGHT
                + locationScore * LOCATION_WEIGHT;

        int percent = (int) Math.round(total * 100);
        if (materialScore == 0.0) {
            percent = Math.min(percent, 49);
        }

        boolean materialCompatible = materialScore >= 0.5;
        boolean quantityAvailable = material.getQuantity() >= requirement.getQuantity();
        boolean conditionSuitable = conditionScore >= 0.75;
        boolean nearby = locationScore >= 0.6;

        return new MatchResult(percent, materialCompatible, quantityAvailable, conditionSuitable, nearby);
    }

    private double materialScore(Category required, Category available) {
        if (required == available) return 1.0;
        Set<Category> related = RELATED_CATEGORIES.getOrDefault(required, Set.of());
        if (related.contains(available)) return 0.5;
        return 0.0;
    }

    private double quantityScore(int requiredQty, int availableQty) {
        if (availableQty <= 0) return 0.0;
        if (availableQty >= requiredQty) return 1.0;
        // Partial availability: proportional score, floor at 0.
        double ratio = (double) availableQty / requiredQty;
        return Math.max(0.0, Math.min(ratio, 0.99));
    }

    private double conditionScore(Condition minimumRequired, Condition available) {
        // Condition enum is ordered worst -> best: USED, GOOD, LIKE_NEW, NEW
        int diff = available.ordinal() - minimumRequired.ordinal();
        if (diff >= 0) {
            // Meets or exceeds requirement.
            return 1.0;
        }
        // Below requirement: score decreases the further below it is.
        int gap = -diff;
        return switch (gap) {
            case 1 -> 0.5;
            default -> 0.15;
        };
    }

    private double locationScore(String requiredLocation, String availableLocation) {
        LocationProximity.ProximityLevel level = LocationProximity.levelBetween(requiredLocation, availableLocation);
        return switch (level) {
            case SAME -> 1.0;
            case NEARBY -> 0.6;
            case DIFFERENT -> 0.2;
        };
    }

    public record MatchResult(
            int score,
            boolean materialCompatible,
            boolean quantityAvailable,
            boolean conditionSuitable,
            boolean nearby
    ) {}
}
