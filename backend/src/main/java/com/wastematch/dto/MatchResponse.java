package com.wastematch.dto;

import com.wastematch.entity.Match;

public record MatchResponse(
        Long id,
        MaterialResponse material,
        Integer score,
        boolean materialCompatible,
        boolean quantityAvailable,
        boolean conditionSuitable,
        boolean nearby
) {
    public static MatchResponse from(Match match, MaterialResponse materialResponse) {
        return new MatchResponse(
                match.getId(),
                materialResponse,
                match.getScore(),
                match.getMaterialCompatible(),
                match.getQuantityAvailable(),
                match.getConditionSuitable(),
                match.getNearby()
        );
    }
}
