package com.wastematch.service;

import com.wastematch.dto.MaterialRequest;
import com.wastematch.dto.MaterialResponse;
import com.wastematch.entity.*;
import com.wastematch.exception.ResourceNotFoundException;
import com.wastematch.exception.UnauthorizedActionException;
import com.wastematch.repository.MaterialRepository;
import com.wastematch.repository.SavedMaterialRepository;
import com.wastematch.repository.UserRepository;
import com.wastematch.util.PossibleUsesRules;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MaterialService {

    private final MaterialRepository materialRepository;
    private final UserRepository userRepository;
    private final SavedMaterialRepository savedMaterialRepository;

    @Transactional
    public MaterialResponse create(Long ownerId, MaterialRequest request) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        OfferType offerType = request.offerType();
        RentalPeriod rentalPeriod = rentalPeriodFor(request, offerType);

        Material material = Material.builder()
                .owner(owner)
                .name(request.name())
                .category(request.category())
                .description(request.description())
                .quantity(request.quantity())
                .unit(request.unit())
                .condition(request.condition())
                .location(request.location())
                .pickupPreference(request.pickupPreference())
                .offerType(offerType)
                .amount(offerType != OfferType.FREE ? request.amount() : null)
                .rentalPeriod(rentalPeriod)
                .imageUrl(request.imageUrl())
                .status(MaterialStatus.AVAILABLE)
                .build();

        materialRepository.save(material);
        return toResponse(material);
    }

    @Transactional
    public MaterialResponse update(Long materialId, Long userId, MaterialRequest request) {
        Material material = getOwnedMaterial(materialId, userId);
        OfferType offerType = request.offerType();
        RentalPeriod rentalPeriod = rentalPeriodFor(request, offerType);

        material.setName(request.name());
        material.setCategory(request.category());
        material.setDescription(request.description());
        material.setQuantity(request.quantity());
        material.setUnit(request.unit());
        material.setCondition(request.condition());
        material.setLocation(request.location());
        material.setPickupPreference(request.pickupPreference());
        material.setOfferType(offerType);
        material.setAmount(offerType != OfferType.FREE ? request.amount() : null);
        material.setRentalPeriod(rentalPeriod);
        if (request.imageUrl() != null) {
            material.setImageUrl(request.imageUrl());
        }

        materialRepository.save(material);
        return toResponse(material);
    }

    @Transactional
    public void delete(Long materialId, Long userId) {
        Material material = getOwnedMaterial(materialId, userId);
        materialRepository.delete(material);
    }

    @Transactional(readOnly = true)
    public MaterialResponse getById(Long materialId) {
        Material material = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found"));
        return toResponse(material);
    }

    @Transactional(readOnly = true)
    public List<MaterialResponse> search(Category category, String location, Condition condition, Boolean free, String query) {
        return materialRepository.search(category, location, condition, free, query).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MaterialResponse> listAll() {
        return materialRepository.findByStatusOrderByCreatedAtDesc(MaterialStatus.AVAILABLE).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MaterialResponse> myListings(Long ownerId) {
        return materialRepository.findByOwnerIdOrderByCreatedAtDesc(ownerId).stream()
                .map(this::toResponse)
                .toList();
    }

    // --- Saved items ---

    @Transactional
    public void saveItem(Long userId, Long materialId) {
        if (savedMaterialRepository.existsByUserIdAndMaterialId(userId, materialId)) {
            return;
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Material material = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found"));

        savedMaterialRepository.save(SavedMaterial.builder().user(user).material(material).build());
    }

    @Transactional
    public void unsaveItem(Long userId, Long materialId) {
        savedMaterialRepository.deleteByUserIdAndMaterialId(userId, materialId);
    }

    @Transactional(readOnly = true)
    public List<MaterialResponse> savedItems(Long userId) {
        return savedMaterialRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(sm -> toResponse(sm.getMaterial()))
                .toList();
    }

    @Transactional(readOnly = true)
    public long savedCount(Long userId) {
        return savedMaterialRepository.countByUserId(userId);
    }

    // --- internal helpers used by other services ---

    @Transactional
    public void reduceQuantity(Material material, int quantity) {
        int remaining = material.getQuantity() - quantity;
        if (remaining < 0) {
            remaining = 0;
        }
        material.setQuantity(remaining);
        if (remaining == 0) {
            material.setStatus(MaterialStatus.UNAVAILABLE);
        }
        materialRepository.save(material);
    }

    @Transactional
    public void restoreQuantity(Material material, int quantity) {
        material.setQuantity(material.getQuantity() + quantity);
        material.setStatus(MaterialStatus.AVAILABLE);
        materialRepository.save(material);
    }

    private Material getOwnedMaterial(Long materialId, Long userId) {
        Material material = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found"));

        if (!material.getOwner().getId().equals(userId)) {
            throw new UnauthorizedActionException("Only the listing owner can perform this action.");
        }
        return material;
    }

    private MaterialResponse toResponse(Material material) {
        return MaterialResponse.from(material, PossibleUsesRules.forCategory(material.getCategory()));
    }

    private RentalPeriod rentalPeriodFor(MaterialRequest request, OfferType offerType) {
        if (offerType == OfferType.FREE) return null;
        if (request.amount() == null || request.amount().signum() <= 0) {
            throw new IllegalArgumentException("Borrow listings need a positive rate.");
        }
        return request.rentalPeriod() == null ? RentalPeriod.DAY : request.rentalPeriod();
    }
}
