package com.wedplan.repository;

import com.wedplan.entity.Vendor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

@Repository
public interface VendorRepository extends JpaRepository<Vendor, Long> {
    List<Vendor> findByCategory(String category);
    List<Vendor> findByCity(String city);
    List<Vendor> findByCategoryAndCity(String category, String city);

    @Query("SELECT DISTINCT v FROM Vendor v JOIN VendorService vs ON vs.vendor = v WHERE vs.category = :category AND vs.active = true")
    List<Vendor> findByServiceCategory(@Param("category") String category);

    @Query("SELECT DISTINCT v FROM Vendor v JOIN VendorService vs ON vs.vendor = v WHERE vs.category = :category AND v.city = :city AND vs.active = true")
    List<Vendor> findByServiceCategoryAndCity(@Param("category") String category, @Param("city") String city);
    Optional<Vendor> findByUserId(Long userId);
}