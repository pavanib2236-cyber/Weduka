package com.wedplan.service;

import com.wedplan.entity.Payment;
import com.wedplan.exception.ResourceNotFoundException;
import com.wedplan.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PaymentService {
    private final PaymentRepository repository;
    public PaymentService(PaymentRepository repository) { this.repository = repository; }

    public Payment createPayment(Payment p) {
        p.setStatus("PENDING");
        return repository.save(p);
    }

    public Payment getPaymentById(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
    }

    public Payment getPaymentByBookingId(Long id) {
        return repository.findByBookingId(id).orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
    }

    public Payment updatePayment(Long id, Payment details) {
        Payment p = getPaymentById(id);
        p.setAmount(details.getAmount());
        p.setRazorpayPaymentId(details.getRazorpayPaymentId());
        p.setStatus(details.getStatus());
        p.setPaidAt(details.getPaidAt());
        return repository.save(p);
    }

    public List<Payment> getAllPayments() { return repository.findAll(); }
}