package com.wedplan.repository;

import com.wedplan.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByWeddingIdOrderByRequestedAtDesc(Long weddingId);
    List<Booking> findByVendorServiceVendorIdOrderByRequestedAtDesc(Long vendorId);
    List<Booking> findByWeddingCustomerIdOrderByRequestedAtDesc(Long customerId);
    List<Booking> findByVendorServiceIdAndStatusIn(Long vendorServiceId, List<String> statuses);
}