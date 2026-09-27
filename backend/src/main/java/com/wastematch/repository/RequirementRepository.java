package com.wastematch.repository;

import com.wastematch.entity.Requirement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RequirementRepository extends JpaRepository<Requirement, Long> {
    List<Requirement> findByUserIdOrderByCreatedAtDesc(Long userId);
}
