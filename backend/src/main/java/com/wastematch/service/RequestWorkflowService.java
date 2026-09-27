package com.wastematch.service;

import com.wastematch.dto.RequestCreateRequest;
import com.wastematch.dto.RequestResponse;
import com.wastematch.entity.*;
import com.wastematch.exception.ConflictException;
import com.wastematch.exception.ResourceNotFoundException;
import com.wastematch.exception.UnauthorizedActionException;
import com.wastematch.repository.MaterialRepository;
import com.wastematch.repository.RequestRepository;
import com.wastematch.repository.ReuseRecordRepository;
import com.wastematch.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RequestWorkflowService {

    private final RequestRepository requestRepository;
    private final MaterialRepository materialRepository;
    private final UserRepository userRepository;
    private final ReuseRecordRepository reuseRecordRepository;
    private final MaterialService materialService;
    private final NotificationService notificationService;

    @Transactional
    public RequestResponse create(Long requesterId, RequestCreateRequest body) {
        Material material = materialRepository.findById(body.materialId())
                .orElseThrow(() -> new ResourceNotFoundException("Material not found"));

        if (material.getStatus() == MaterialStatus.UNAVAILABLE) {
            throw new ConflictException("This item is no longer available.");
        }

        if (material.getOwner().getId().equals(requesterId)) {
            throw new ConflictException("You cannot request your own listing.");
        }

        User requester = userRepository.findById(requesterId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        int quantity = body.quantity() == null ? material.getQuantity() : body.quantity();
        if (quantity > material.getQuantity()) {
            throw new ConflictException("Requested quantity exceeds what is available.");
        }

        Request request = Request.builder()
                .material(material)
                .requester(requester)
                .quantity(quantity)
                .status(RequestStatus.REQUESTED)
                .build();

        requestRepository.save(request);

        notificationService.notifyNewRequest(material.getOwner(), material, requester);

        return RequestResponse.from(request);
    }

    @Transactional
    public RequestResponse accept(Long requestId, Long ownerId) {
        Request request = getOwnedRequest(requestId, ownerId);

        if (request.getStatus() != RequestStatus.REQUESTED) {
            throw new ConflictException("Only pending requests can be accepted.");
        }

        request.setStatus(RequestStatus.ACCEPTED);
        requestRepository.save(request);

        notificationService.notifyRequestAccepted(request.getRequester(), request.getMaterial());

        return RequestResponse.from(request);
    }

    @Transactional
    public RequestResponse decline(Long requestId, Long ownerId) {
        Request request = getOwnedRequest(requestId, ownerId);

        if (request.getStatus() != RequestStatus.REQUESTED) {
            throw new ConflictException("Only pending requests can be declined.");
        }

        request.setStatus(RequestStatus.DECLINED);
        requestRepository.save(request);

        notificationService.notifyRequestDeclined(request.getRequester(), request.getMaterial());

        return RequestResponse.from(request);
    }

    @Transactional
    public RequestResponse complete(Long requestId, Long ownerId) {
        Request request = getOwnedRequest(requestId, ownerId);

        if (request.getStatus() != RequestStatus.ACCEPTED) {
            throw new ConflictException("Only accepted requests can be marked completed.");
        }

        Material material = request.getMaterial();

        // Reduce remaining quantity; listing becomes UNAVAILABLE if it hits zero.
        materialService.reduceQuantity(material, request.getQuantity());

        request.setStatus(RequestStatus.COMPLETED);
        requestRepository.save(request);

        ReuseRecord record = ReuseRecord.builder()
                .material(material)
                .giver(material.getOwner())
                .receiver(request.getRequester())
                .quantity(request.getQuantity())
                .build();
        reuseRecordRepository.save(record);

        notificationService.notifyRequestCompleted(request.getRequester(), material);

        return RequestResponse.from(request);
    }

    @Transactional(readOnly = true)
    public List<RequestResponse> myRequests(Long requesterId) {
        return requestRepository.findByRequesterIdOrderByCreatedAtDesc(requesterId).stream()
                .map(RequestResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RequestResponse> incomingRequests(Long ownerId) {
        return requestRepository.findByMaterialOwnerIdOrderByCreatedAtDesc(ownerId).stream()
                .map(RequestResponse::from)
                .toList();
    }

    private Request getOwnedRequest(Long requestId, Long ownerId) {
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        if (!request.getMaterial().getOwner().getId().equals(ownerId)) {
            throw new UnauthorizedActionException("Only the listing owner can perform this action.");
        }
        return request;
    }
}
