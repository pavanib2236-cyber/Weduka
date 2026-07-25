package com.wedplan.repository;

import com.wedplan.entity.WeddingEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WeddingEventRepository extends JpaRepository<WeddingEvent, Long> {
    List<WeddingEvent> findByWeddingId(Long weddingId);
}