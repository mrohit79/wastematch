package com.wastematch.service;

import com.wastematch.dto.MatchResponse;
import com.wastematch.dto.MaterialResponse;
import com.wastematch.entity.*;
import com.wastematch.exception.ResourceNotFoundException;
import com.wastematch.repository.MaterialRepository;
import com.wastematch.repository.MatchRepository;
import com.wastematch.repository.RequirementRepository;
import com.wastematch.util.PossibleUsesRules;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MatchingService {

    private static final int MIN_SCORE_TO_STORE = 30;

    private final RequirementRepository requirementRepository;
    private final MaterialRepository materialRepository;
    private final MatchRepository matchRepository;
    private final MatchScoreCalculator calculator;
    private final NotificationService notificationService;

    /**
     * Recalculates matches for a requirement against all currently available materials
     * and persists them, replacing any previous matches for that requirement.
     */
    @Transactional
    public List<MatchResponse> recalculateForRequirement(Long requirementId) {
        Requirement requirement = requirementRepository.findById(requirementId)
                .orElseThrow(() -> new ResourceNotFoundException("Requirement not found"));

        matchRepository.deleteByRequirementId(requirementId);

        List<Material> candidates = materialRepository.findByStatusOrderByCreatedAtDesc(MaterialStatus.AVAILABLE);

        List<Match> matches = candidates.stream()
                .filter(m -> !m.getOwner().getId().equals(requirement.getUser().getId()))
                .map(material -> {
                    MatchScoreCalculator.MatchResult result = calculator.calculate(requirement, material);
                    return Match.builder()
                            .requirement(requirement)
                            .material(material)
                            .score(result.score())
                            .materialCompatible(result.materialCompatible())
                            .quantityAvailable(result.quantityAvailable())
                            .conditionSuitable(result.conditionSuitable())
                            .nearby(result.nearby())
                            .build();
                })
                .filter(match -> match.getScore() >= MIN_SCORE_TO_STORE)
                .sorted(Comparator.comparingInt(Match::getScore).reversed())
                .toList();

        matchRepository.saveAll(matches);

        // Notify the requirement owner about strong new matches.
        matches.stream()
                .filter(m -> m.getScore() >= 70)
                .limit(3)
                .forEach(m -> notificationService.notifyNewMatch(requirement.getUser(), m.getMaterial(), m.getScore()));

        return matches.stream()
                .map(m -> MatchResponse.from(m, toMaterialResponse(m.getMaterial())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MatchResponse> getRecommendedMatches(Long requirementId) {
        Requirement requirement = requirementRepository.findById(requirementId)
                .orElseThrow(() -> new ResourceNotFoundException("Requirement not found"));

        List<Match> matches = matchRepository.findByRequirementIdOrderByScoreDesc(requirementId);

        return matches.stream()
                .map(m -> MatchResponse.from(m, toMaterialResponse(m.getMaterial())))
                .toList();
    }

    private MaterialResponse toMaterialResponse(Material material) {
        return MaterialResponse.from(material, PossibleUsesRules.forCategory(material.getCategory()));
    }
}
