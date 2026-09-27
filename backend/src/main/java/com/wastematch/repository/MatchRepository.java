package com.wastematch.repository;

import com.wastematch.entity.Match;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MatchRepository extends JpaRepository<Match, Long> {
    List<Match> findByRequirementIdOrderByScoreDesc(Long requirementId);
    void deleteByRequirementId(Long requirementId);
}
