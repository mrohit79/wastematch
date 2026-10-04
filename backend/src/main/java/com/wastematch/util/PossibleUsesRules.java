package com.wastematch.util;

import com.wastematch.entity.Category;

import java.util.List;
import java.util.Map;

/**
 * Simple, explicit rule-based "possible uses" suggestions per category.
 * Not AI — just a static lookup, as the product spec requires.
 */
public final class PossibleUsesRules {

        private static final Map<Category, List<String>> USES = Map.ofEntries(
            Map.entry(Category.WOOD, List.of("Small shelf", "Plant stand", "Craft project")),
            Map.entry(Category.CARDBOARD_PACKAGING, List.of("Storage", "Moving", "Packaging")),
            Map.entry(Category.TILES, List.of("Decorative wall", "Small flooring project", "DIY furniture")),
            Map.entry(Category.PAINT, List.of("Touch-up painting", "Craft & art projects", "Furniture upcycling")),
            Map.entry(Category.FURNITURE, List.of("Direct reuse", "Restoration project", "Spare parts for repairs")),
            Map.entry(Category.CONSTRUCTION_MATERIALS, List.of("Small repair jobs", "Garden landscaping", "DIY structures")),
            Map.entry(Category.OFFICE_SUPPLIES, List.of("Home office setup", "School/college use", "Community center use")),
            Map.entry(Category.ELECTRICAL, List.of("Repair spare parts", "DIY electronics project", "Workshop use")),
            Map.entry(Category.HOUSEHOLD, List.of("Direct household use", "Donation", "Second household setup")),
            Map.entry(Category.STATIONERY, List.of("School supplies", "Office restock", "Craft project")),
            Map.entry(Category.METAL, List.of("Metal craft project", "Repair material", "Scrap for fabrication")),
            Map.entry(Category.PLASTIC, List.of("Storage containers", "Craft project", "Organizing material"))
    );

    private PossibleUsesRules() {}

    public static List<String> forCategory(Category category) {
        return USES.getOrDefault(category, List.of("General reuse", "Donation", "Repurposing project"));
    }
}
