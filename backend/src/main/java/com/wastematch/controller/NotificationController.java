package com.wastematch.controller;

import com.wastematch.dto.NotificationResponse;
import com.wastematch.security.CurrentUser;
import com.wastematch.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<NotificationResponse>> list(@AuthenticationPrincipal CurrentUser user) {
        return ResponseEntity.ok(notificationService.getForUser(user.id()));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> unreadCount(@AuthenticationPrincipal CurrentUser user) {
        return ResponseEntity.ok(Map.of("count", notificationService.unreadCount(user.id())));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markAsRead(@AuthenticationPrincipal CurrentUser user, @PathVariable Long id) {
        return ResponseEntity.ok(notificationService.markAsRead(id, user.id()));
    }
}
