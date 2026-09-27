package com.wastematch.repository;

import com.wastematch.entity.SavedMaterial;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedMaterialRepository extends JpaRepository<SavedMaterial, Long> {
    List<SavedMaterial> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<SavedMaterial> findByUserIdAndMaterialId(Long userId, Long materialId);
    boolean existsByUserIdAndMaterialId(Long userId, Long materialId);
    long countByUserId(Long userId);
    void deleteByUserIdAndMaterialId(Long userId, Long materialId);
}
