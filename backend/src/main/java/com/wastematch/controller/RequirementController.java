package com.wastematch.controller;

import com.wastematch.dto.RequirementRequest;
import com.wastematch.dto.RequirementResponse;
import com.wastematch.security.CurrentUser;
import com.wastematch.service.RequirementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requirements")
@RequiredArgsConstructor
public class RequirementController {

    private final RequirementService requirementService;

    @GetMapping
    public ResponseEntity<List<RequirementResponse>> list() {
        return ResponseEntity.ok(requirementService.listAll());
    }

    @GetMapping("/mine")
    public ResponseEntity<List<RequirementResponse>> mine(@AuthenticationPrincipal CurrentUser user) {
        return ResponseEntity.ok(requirementService.myRequirements(user.id()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RequirementResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(requirementService.getById(id));
    }

    @PostMapping
    public ResponseEntity<RequirementResponse> create(@AuthenticationPrincipal CurrentUser user,
                                                        @Valid @RequestBody RequirementRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(requirementService.create(user.id(), request));
    }
}
