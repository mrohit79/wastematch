package com.wastematch.service;

import com.wastematch.dto.NotificationResponse;
import com.wastematch.entity.Material;
import com.wastematch.entity.Notification;
import com.wastematch.entity.NotificationType;
import com.wastematch.entity.OfferType;
import com.wastematch.entity.User;
import com.wastematch.exception.ResourceNotFoundException;
import com.wastematch.exception.UnauthorizedActionException;
import com.wastematch.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional(readOnly = true)
    public List<NotificationResponse> getForUser(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(NotificationResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (!notification.getUser().getId().equals(userId)) {
            throw new UnauthorizedActionException("You cannot modify another user's notification.");
        }

        notification.setIsRead(true);
        notificationRepository.save(notification);
        return NotificationResponse.from(notification);
    }

    @Transactional
    public void notifyNewRequest(User owner, Material material, User requester) {
        String action = material.getOfferType() == OfferType.FREE ? "requested your donation of " : "requested to borrow ";
        create(owner, NotificationType.NEW_REQUEST, requester.getName() + " " + action + material.getName() + ".");
    }

    @Transactional
    public void notifyRequestAccepted(User requester, Material material) {
        create(requester, NotificationType.REQUEST_ACCEPTED,
                "Your request for " + material.getName() + " was accepted.");
    }

    @Transactional
    public void notifyRequestDeclined(User requester, Material material) {
        create(requester, NotificationType.REQUEST_DECLINED,
                "Your request for " + material.getName() + " was declined.");
    }

    @Transactional
    public void notifyRequestCompleted(User user, Material material) {
        create(user, NotificationType.REQUEST_COMPLETED,
                "The exchange for " + material.getName() + " is complete.");
    }

    @Transactional
    public void notifyBorrowStarted(User requester, Material material, java.time.Instant dueAt) {
        create(requester, NotificationType.REQUEST_ACCEPTED,
                "Your borrow of " + material.getName() + " is approved. Return it by " + dueAt + ".");
    }

    @Transactional
    public void notifyReturnRequested(User owner, Material material, User requester) {
        create(owner, NotificationType.BORROW_RETURN_REQUESTED,
                requester.getName() + " marked " + material.getName() + " as returned. Please confirm it.");
    }

    @Transactional
    public void notifyBorrowReturned(User requester, Material material) {
        create(requester, NotificationType.BORROW_RETURNED,
                "The lender confirmed the return of " + material.getName() + ".");
    }

    @Transactional
    public void notifyNewMatch(User user, Material material, int score) {
        create(user, NotificationType.NEW_MATCH,
                "A new material matches your requirement: " + material.getName() + " (" + score + "% match).");
    }

    private void create(User user, NotificationType type, String message) {
        Notification notification = Notification.builder()
                .user(user)
                .type(type)
                .message(message)
                .isRead(false)
                .build();
        notificationRepository.save(notification);
    }
}
