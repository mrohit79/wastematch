package com.wastematch.repository;

import com.wastematch.entity.ReuseRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReuseRecordRepository extends JpaRepository<ReuseRecord, Long> {
    List<ReuseRecord> findByGiverId(Long giverId);
    List<ReuseRecord> findByReceiverId(Long receiverId);
    long countByGiverId(Long giverId);
    long countByReceiverId(Long receiverId);
}
