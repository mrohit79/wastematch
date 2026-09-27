package com.wastematch.repository;

import com.wastematch.entity.Request;
import com.wastematch.entity.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RequestRepository extends JpaRepository<Request, Long> {
    List<Request> findByRequesterIdOrderByCreatedAtDesc(Long requesterId);
    List<Request> findByMaterialOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<Request> findByMaterialIdAndStatus(Long materialId, RequestStatus status);
    long countByMaterialOwnerIdAndStatus(Long ownerId, RequestStatus status);
}
