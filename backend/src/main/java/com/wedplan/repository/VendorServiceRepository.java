package com.wedplan.repository;

import com.wedplan.entity.VendorService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface VendorServiceRepository extends JpaRepository<VendorService, Long> {
    @Query("SELECT v FROM VendorService v WHERE v.vendor.id = :vendorId AND (v.active IS NULL OR v.active = true)")
    List<VendorService> findByVendorId(@Param("vendorId") Long vendorId);
}