package com.wastematch.controller;

import com.wastematch.dto.RequestCreateRequest;
import com.wastematch.dto.RequestResponse;
import com.wastematch.security.CurrentUser;
import com.wastematch.service.RequestWorkflowService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
public class RequestController {

    private final RequestWorkflowService requestWorkflowService;

    @PostMapping
    public ResponseEntity<RequestResponse> create(@AuthenticationPrincipal CurrentUser user,
                                                    @Valid @RequestBody RequestCreateRequest body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(requestWorkflowService.create(user.id(), body));
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<RequestResponse> accept(@AuthenticationPrincipal CurrentUser user, @PathVariable Long id) {
        return ResponseEntity.ok(requestWorkflowService.accept(id, user.id()));
    }

    @PutMapping("/{id}/decline")
    public ResponseEntity<RequestResponse> decline(@AuthenticationPrincipal CurrentUser user, @PathVariable Long id) {
        return ResponseEntity.ok(requestWorkflowService.decline(id, user.id()));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<RequestResponse> complete(@AuthenticationPrincipal CurrentUser user, @PathVariable Long id) {
        return ResponseEntity.ok(requestWorkflowService.complete(id, user.id()));
    }

    @PutMapping("/{id}/return")
    public ResponseEntity<RequestResponse> requestReturn(@AuthenticationPrincipal CurrentUser user, @PathVariable Long id) {
        return ResponseEntity.ok(requestWorkflowService.requestReturn(id, user.id()));
    }

    @PutMapping("/{id}/confirm-return")
    public ResponseEntity<RequestResponse> confirmReturn(@AuthenticationPrincipal CurrentUser user, @PathVariable Long id) {
        return ResponseEntity.ok(requestWorkflowService.confirmReturn(id, user.id()));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<RequestResponse>> mine(@AuthenticationPrincipal CurrentUser user) {
        return ResponseEntity.ok(requestWorkflowService.myRequests(user.id()));
    }

    @GetMapping("/incoming")
    public ResponseEntity<List<RequestResponse>> incoming(@AuthenticationPrincipal CurrentUser user) {
        return ResponseEntity.ok(requestWorkflowService.incomingRequests(user.id()));
    }
}
