package com.wastematch;

import com.wastematch.entity.*;
import com.wastematch.service.MatchScoreCalculator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class MatchScoreCalculatorTest {

    private final MatchScoreCalculator calculator = new MatchScoreCalculator();

    private User user(String location) {
        return User.builder().id(1L).name("Test").email("t@example.com").location(location)
                .userType(UserType.INDIVIDUAL).build();
    }

    @Test
    void exactCategorySameLocationEnoughQuantityAndCondition_scoresHigh() {
        Requirement req = Requirement.builder()
                .user(user("Pallavaram"))
                .category(Category.CARDBOARD_PACKAGING)
                .quantity(30)
                .minimumCondition(Condition.GOOD)
                .location("Pallavaram")
                .build();

        Material mat = Material.builder()
                .owner(user("Pallavaram"))
                .category(Category.CARDBOARD_PACKAGING)
                .quantity(50)
                .condition(Condition.GOOD)
                .location("Pallavaram")
                .build();

        MatchScoreCalculator.MatchResult result = calculator.calculate(req, mat);

        assertEquals(100, result.score());
        assertTrue(result.materialCompatible());
        assertTrue(result.quantityAvailable());
        assertTrue(result.conditionSuitable());
        assertTrue(result.nearby());
    }

    @Test
    void unrelatedCategory_scoresLow() {
        Requirement req = Requirement.builder()
                .user(user("Pallavaram"))
                .category(Category.ELECTRICAL)
                .quantity(10)
                .minimumCondition(Condition.GOOD)
                .location("Pallavaram")
                .build();

        Material mat = Material.builder()
                .owner(user("Pallavaram"))
                .category(Category.CARDBOARD_PACKAGING)
                .quantity(50)
                .condition(Condition.GOOD)
                .location("Pallavaram")
                .build();

        MatchScoreCalculator.MatchResult result = calculator.calculate(req, mat);

        assertFalse(result.materialCompatible());
        assertTrue(result.score() < 50);
    }

    @Test
    void insufficientQuantity_reducesScoreAndFlag() {
        Requirement req = Requirement.builder()
                .user(user("Pallavaram"))
                .category(Category.CARDBOARD_PACKAGING)
                .quantity(100)
                .minimumCondition(Condition.GOOD)
                .location("Pallavaram")
                .build();

        Material mat = Material.builder()
                .owner(user("Pallavaram"))
                .category(Category.CARDBOARD_PACKAGING)
                .quantity(20)
                .condition(Condition.GOOD)
                .location("Pallavaram")
                .build();

        MatchScoreCalculator.MatchResult result = calculator.calculate(req, mat);

        assertFalse(result.quantityAvailable());
        assertTrue(result.score() < 100);
    }

    @Test
    void differentDistantLocation_lowersLocationComponent() {
        Requirement req = Requirement.builder()
                .user(user("Pallavaram"))
                .category(Category.CARDBOARD_PACKAGING)
                .quantity(10)
                .minimumCondition(Condition.GOOD)
                .location("Pallavaram")
                .build();

        Material near = Material.builder()
                .owner(user("Tambaram")).category(Category.CARDBOARD_PACKAGING)
                .quantity(10).condition(Condition.GOOD).location("Tambaram").build();

        Material far = Material.builder()
                .owner(user("Adyar")).category(Category.CARDBOARD_PACKAGING)
                .quantity(10).condition(Condition.GOOD).location("Adyar").build();

        int nearScore = calculator.calculate(req, near).score();
        int farScore = calculator.calculate(req, far).score();

        assertTrue(nearScore > farScore);
    }
}
