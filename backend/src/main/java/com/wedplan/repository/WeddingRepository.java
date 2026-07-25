package com.wedplan.repository;

import com.wedplan.entity.Wedding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WeddingRepository extends JpaRepository<Wedding, Long> {
    List<Wedding> findByCustomerId(Long customerId);
}