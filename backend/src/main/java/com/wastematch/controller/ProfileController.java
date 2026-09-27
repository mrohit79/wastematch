package com.wastematch.controller;

import com.wastematch.dto.DashboardStatsResponse;
import com.wastematch.dto.ProfileResponse;
import com.wastematch.security.CurrentUser;
import com.wastematch.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<ProfileResponse> getProfile(@AuthenticationPrincipal CurrentUser user) {
        return ResponseEntity.ok(profileService.getProfile(user.id()));
    }

    @GetMapping("/dashboard-stats")
    public ResponseEntity<DashboardStatsResponse> dashboardStats(@AuthenticationPrincipal CurrentUser user) {
        return ResponseEntity.ok(profileService.getDashboardStats(user.id()));
    }
}
