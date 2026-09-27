package com.wastematch.service;

import com.wastematch.dto.RequirementRequest;
import com.wastematch.dto.RequirementResponse;
import com.wastematch.entity.Requirement;
import com.wastematch.entity.User;
import com.wastematch.exception.ResourceNotFoundException;
import com.wastematch.repository.RequirementRepository;
import com.wastematch.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RequirementService {

    private final RequirementRepository requirementRepository;
    private final UserRepository userRepository;
    private final MatchingService matchingService;

    @Transactional
    public RequirementResponse create(Long userId, RequirementRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Requirement requirement = Requirement.builder()
                .user(user)
                .material(request.material())
                .category(request.category())
                .quantity(request.quantity())
                .unit(request.unit())
                .minimumCondition(request.minimumCondition())
                .location(request.location())
                .description(request.description())
                .build();

        requirementRepository.save(requirement);

        // Immediately compute matches so the caller can show results.
        matchingService.recalculateForRequirement(requirement.getId());

        return RequirementResponse.from(requirement);
    }

    @Transactional(readOnly = true)
    public List<RequirementResponse> myRequirements(Long userId) {
        return requirementRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(RequirementResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RequirementResponse> listAll() {
        return requirementRepository.findAll().stream()
                .map(RequirementResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public RequirementResponse getById(Long id) {
        return RequirementResponse.from(requirementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Requirement not found")));
    }
}
