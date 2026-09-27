package com.wastematch.controller;

import com.wastematch.dto.MatchResponse;
import com.wastematch.service.MatchingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {

    private final MatchingService matchingService;

    @GetMapping("/recommended")
    public ResponseEntity<List<MatchResponse>> recommended(@RequestParam Long requirementId) {
        return ResponseEntity.ok(matchingService.getRecommendedMatches(requirementId));
    }

    @PostMapping("/recalculate")
    public ResponseEntity<List<MatchResponse>> recalculate(@RequestParam Long requirementId) {
        return ResponseEntity.ok(matchingService.recalculateForRequirement(requirementId));
    }
}
