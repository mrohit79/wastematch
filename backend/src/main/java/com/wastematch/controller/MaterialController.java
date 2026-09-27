package com.wastematch.controller;

import com.wastematch.dto.MaterialRequest;
import com.wastematch.dto.MaterialResponse;
import com.wastematch.entity.Category;
import com.wastematch.entity.Condition;
import com.wastematch.security.CurrentUser;
import com.wastematch.service.MaterialService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materials")
@RequiredArgsConstructor
public class MaterialController {

    private final MaterialService materialService;

    @GetMapping
    public ResponseEntity<List<MaterialResponse>> list(
            @RequestParam(required = false) Category category,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Condition condition,
            @RequestParam(required = false) Boolean free,
            @RequestParam(required = false) String search
    ) {
        if (category == null && location == null && condition == null && free == null && search == null) {
            return ResponseEntity.ok(materialService.listAll());
        }
        return ResponseEntity.ok(materialService.search(category, location, condition, free, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MaterialResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(materialService.getById(id));
    }

    @PostMapping
    public ResponseEntity<MaterialResponse> create(@AuthenticationPrincipal CurrentUser user,
                                                     @Valid @RequestBody MaterialRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(materialService.create(user.id(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MaterialResponse> update(@AuthenticationPrincipal CurrentUser user,
                                                     @PathVariable Long id,
                                                     @Valid @RequestBody MaterialRequest request) {
        return ResponseEntity.ok(materialService.update(id, user.id(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal CurrentUser user, @PathVariable Long id) {
        materialService.delete(id, user.id());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/mine")
    public ResponseEntity<List<MaterialResponse>> myListings(@AuthenticationPrincipal CurrentUser user) {
        return ResponseEntity.ok(materialService.myListings(user.id()));
    }

    @PostMapping("/{id}/save")
    public ResponseEntity<Void> save(@AuthenticationPrincipal CurrentUser user, @PathVariable Long id) {
        materialService.saveItem(user.id(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/save")
    public ResponseEntity<Void> unsave(@AuthenticationPrincipal CurrentUser user, @PathVariable Long id) {
        materialService.unsaveItem(user.id(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/saved")
    public ResponseEntity<List<MaterialResponse>> saved(@AuthenticationPrincipal CurrentUser user) {
        return ResponseEntity.ok(materialService.savedItems(user.id()));
    }
}
