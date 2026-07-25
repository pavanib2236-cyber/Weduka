package com.wedplan.repository;

import com.wedplan.entity.Guest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GuestRepository extends JpaRepository<Guest, Long> {
    List<Guest> findByWeddingId(Long weddingId);
    List<Guest> findByWeddingCustomerId(Long customerId);
}