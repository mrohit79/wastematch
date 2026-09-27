package com.wastematch.service;

import com.wastematch.dto.DashboardStatsResponse;
import com.wastematch.dto.ProfileResponse;
import com.wastematch.entity.MaterialStatus;
import com.wastematch.entity.RequestStatus;
import com.wastematch.entity.User;
import com.wastematch.exception.ResourceNotFoundException;
import com.wastematch.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final ReuseRecordRepository reuseRecordRepository;
    private final MaterialRepository materialRepository;
    private final RequestRepository requestRepository;
    private final SavedMaterialRepository savedMaterialRepository;

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        long itemsGiven = reuseRecordRepository.countByGiverId(userId);
        long itemsReceived = reuseRecordRepository.countByReceiverId(userId);
        long successfulExchanges = itemsGiven + itemsReceived;

        return new ProfileResponse(
                user.getId(), user.getName(), user.getEmail(), user.getUserType().name(),
                user.getLocation(), itemsGiven, itemsReceived, successfulExchanges
        );
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats(Long userId) {
        long activeListings = materialRepository.findByOwnerIdOrderByCreatedAtDesc(userId).stream()
                .filter(m -> m.getStatus() == MaterialStatus.AVAILABLE)
                .count();

        long requests = requestRepository.findByRequesterIdOrderByCreatedAtDesc(userId).size();

        long completed = requestRepository.findByMaterialOwnerIdOrderByCreatedAtDesc(userId).stream()
                .filter(r -> r.getStatus() == RequestStatus.COMPLETED)
                .count()
                + requestRepository.findByRequesterIdOrderByCreatedAtDesc(userId).stream()
                .filter(r -> r.getStatus() == RequestStatus.COMPLETED)
                .count();

        long saved = savedMaterialRepository.countByUserId(userId);

        return new DashboardStatsResponse(activeListings, requests, completed, saved);
    }
}
