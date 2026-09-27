package com.wastematch.config;

import com.wastematch.entity.*;
import com.wastematch.repository.MaterialRepository;
import com.wastematch.repository.RequirementRepository;
import com.wastematch.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds a small set of fictional demo users, listings and a requirement so the
 * complete flow (register -> post -> match -> request -> complete) can be
 * explored immediately. Only runs when the "demo" profile is active:
 *   mvn spring-boot:run -Dspring-boot.run.profiles=demo
 */
@Component
@Profile("demo")
@RequiredArgsConstructor
public class DemoDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final MaterialRepository materialRepository;
    private final RequirementRepository requirementRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return; // already seeded
        }

        User priya = userRepository.save(User.builder()
                .name("Priya Raman")
                .email("priya@example.com")
                .password(passwordEncoder.encode("password123"))
                .userType(UserType.INDIVIDUAL)
                .location("Pallavaram")
                .build());

        User karthik = userRepository.save(User.builder()
                .name("Karthik Studio Furniture")
                .email("karthik@example.com")
                .password(passwordEncoder.encode("password123"))
                .userType(UserType.BUSINESS)
                .location("Porur")
                .build());

        User greenCircle = userRepository.save(User.builder()
                .name("Green Circle NGO")
                .email("greencircle@example.com")
                .password(passwordEncoder.encode("password123"))
                .userType(UserType.NGO_COMMUNITY_GROUP)
                .location("Tambaram")
                .build());

        materialRepository.save(Material.builder()
                .owner(priya)
                .name("Cardboard Boxes")
                .category(Category.CARDBOARD_PACKAGING)
                .description("50 sturdy cardboard boxes from a recent house move. Good condition, flat-packed.")
                .quantity(50)
                .unit("pieces")
                .condition(Condition.GOOD)
                .location("Pallavaram")
                .pickupPreference("Self pickup preferred")
                .offerType(OfferType.FREE)
                .status(MaterialStatus.AVAILABLE)
                .build());

        materialRepository.save(Material.builder()
                .owner(karthik)
                .name("Offcut Wood Planks")
                .category(Category.WOOD)
                .description("Leftover teak wood planks from furniture production. Good for small projects.")
                .quantity(20)
                .unit("pieces")
                .condition(Condition.LIKE_NEW)
                .location("Porur")
                .pickupPreference("Workshop pickup, weekdays")
                .offerType(OfferType.SET_AMOUNT)
                .amount(java.math.BigDecimal.valueOf(500))
                .status(MaterialStatus.AVAILABLE)
                .build());

        materialRepository.save(Material.builder()
                .owner(greenCircle)
                .name("Ceramic Floor Tiles")
                .category(Category.TILES)
                .description("Extra ceramic tiles from a community hall renovation.")
                .quantity(80)
                .unit("pieces")
                .condition(Condition.NEW)
                .location("Tambaram")
                .pickupPreference("NGO office pickup")
                .offerType(OfferType.FREE)
                .status(MaterialStatus.AVAILABLE)
                .build());

        requirementRepository.save(Requirement.builder()
                .user(karthik)
                .material("Cardboard Boxes")
                .category(Category.CARDBOARD_PACKAGING)
                .quantity(30)
                .unit("pieces")
                .minimumCondition(Condition.GOOD)
                .location("Pallavaram")
                .description("Need boxes to pack furniture for delivery.")
                .build());
    }
}
