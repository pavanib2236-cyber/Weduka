package com.wedplan.service;

import com.wedplan.entity.Booking;
import com.wedplan.entity.Payment;
import com.wedplan.repository.BookingRepository;
import com.wedplan.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.*;

@Service
public class BudgetService {
    private final BookingRepository bRepo;
    private final PaymentRepository pRepo;
    public BudgetService(BookingRepository bRepo, PaymentRepository pRepo) { this.bRepo = bRepo; this.pRepo = pRepo; }

    public BigDecimal getTotalSpent(Long weddingId) {
        return bRepo.findByWeddingIdOrderByRequestedAtDesc(weddingId).stream()
                .filter(b -> "PAID".equals(b.getStatus()))
                .map(b -> b.getVendorService().getPrice())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public Map<String, Object> getBudgetSummary(Long weddingId) {
        Map<String, Object> summary = new HashMap<>();
        summary.put("weddingId", weddingId);
        summary.put("totalSpent", getTotalSpent(weddingId));
        
        long bookingsCount = bRepo.findByWeddingIdOrderByRequestedAtDesc(weddingId).stream()
                .filter(b -> "PAID".equals(b.getStatus()))
                .count();
        summary.put("bookingsCount", bookingsCount);
        
        return summary;
    }
}