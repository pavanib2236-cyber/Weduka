package com.wedplan.repository;

import com.wedplan.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    List<Wishlist> findByCustomerId(Long customerId);
    Optional<Wishlist> findByCustomerIdAndVendorId(Long customerId, Long vendorId);
}