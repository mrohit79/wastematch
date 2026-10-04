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

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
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

        boolean borrowing = material.getOfferType() != OfferType.FREE;
        Integer rentalDuration = body.rentalDuration();
        RentalPeriod rentalPeriod = borrowing
                ? material.getRentalPeriod() == null ? RentalPeriod.DAY : material.getRentalPeriod()
                : null;
        BigDecimal totalAmount = null;
        if (borrowing) {
            if (rentalDuration == null || rentalDuration < 1) {
                throw new IllegalArgumentException("Choose how long you need to borrow this item.");
            }
            if (material.getAmount() == null || material.getAmount().signum() <= 0) {
                throw new ConflictException("This borrow listing has no valid rate yet.");
            }
            totalAmount = material.getAmount()
                    .multiply(BigDecimal.valueOf(rentalDuration))
                    .multiply(BigDecimal.valueOf(quantity))
                    .setScale(2, RoundingMode.HALF_UP);
        } else if (rentalDuration != null) {
            throw new IllegalArgumentException("Donation requests do not have a rental duration.");
        }

        Request request = Request.builder()
                .material(material)
                .requester(requester)
                .quantity(quantity)
                .rentalDuration(rentalDuration)
                .rentalPeriod(rentalPeriod)
                .totalAmount(totalAmount)
                .fulfillmentType(body.fulfillmentType())
                .fulfillmentDetails(body.fulfillmentDetails().trim())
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

        Material material = request.getMaterial();
        if (material.getOfferType() != OfferType.FREE) {
            if (request.getQuantity() > material.getQuantity()) {
                throw new ConflictException("There is no longer enough stock for this borrow request.");
            }
            materialService.reduceQuantity(material, request.getQuantity());
            request.setStatus(RequestStatus.ACCEPTED);
            RentalPeriod period = request.getRentalPeriod() == null ? RentalPeriod.DAY : request.getRentalPeriod();
            Instant dueAt = period.dueAt(Instant.now(), request.getRentalDuration());
            request.setRentalPeriod(period);
            request.setDueAt(dueAt);
            notificationService.notifyBorrowStarted(request.getRequester(), material, dueAt);
        } else {
            request.setStatus(RequestStatus.ACCEPTED);
            notificationService.notifyRequestAccepted(request.getRequester(), material);
        }
        requestRepository.save(request);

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
        if (request.getMaterial().getOfferType() != OfferType.FREE) {
            throw new ConflictException("Borrowed items must be returned and confirmed by the lender.");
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

    @Transactional
    public RequestResponse requestReturn(Long requestId, Long requesterId) {
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        if (!request.getRequester().getId().equals(requesterId)) {
            throw new UnauthorizedActionException("Only the borrower can request a return.");
        }
        if (request.getMaterial().getOfferType() == OfferType.FREE || request.getStatus() != RequestStatus.ACCEPTED
            || request.getReturnRequestedAt() != null) {
            throw new ConflictException("Only active borrows can be returned.");
        }

        request.setReturnRequestedAt(Instant.now());
        requestRepository.save(request);
        notificationService.notifyReturnRequested(
                request.getMaterial().getOwner(), request.getMaterial(), request.getRequester());
        return RequestResponse.from(request);
    }

    @Transactional
    public RequestResponse confirmReturn(Long requestId, Long ownerId) {
        Request request = getOwnedRequest(requestId, ownerId);
        if (request.getMaterial().getOfferType() == OfferType.FREE || request.getStatus() != RequestStatus.ACCEPTED
            || request.getReturnRequestedAt() == null) {
            throw new ConflictException("The borrower has not requested a return confirmation.");
        }

        materialService.restoreQuantity(request.getMaterial(), request.getQuantity());
        request.setStatus(RequestStatus.COMPLETED);
        requestRepository.save(request);
        notificationService.notifyBorrowReturned(request.getRequester(), request.getMaterial());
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
