package com.wedplan.controller;

import com.wedplan.entity.Booking;
import com.wedplan.entity.Payment;
import com.wedplan.repository.BookingRepository;
import com.wedplan.repository.PaymentRepository;
import com.wedplan.service.EmailService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import org.json.JSONObject;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "http://localhost:3000")
public class PaymentController {
    
    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final com.wedplan.service.NotificationService notificationService;
    private final EmailService emailService;

    public PaymentController(PaymentRepository paymentRepository, BookingRepository bookingRepository, com.wedplan.service.NotificationService notificationService, EmailService emailService) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> payload) {
        try {
            Long bookingId = Long.valueOf(payload.get("bookingId").toString());
            Booking booking = bookingRepository.findById(bookingId).orElseThrow();
            
            RazorpayClient client = new RazorpayClient(keyId, keySecret);
            
            JSONObject orderRequest = new JSONObject();
            int amount = booking.getVendorService().getPrice().multiply(new BigDecimal(100)).intValue();
            orderRequest.put("amount", amount);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "txn_" + bookingId);
            
            String orderId = "mock_order_" + UUID.randomUUID().toString().substring(0, 8);
            
            if (!keyId.startsWith("rzp_test_dummy")) {
                Order order = client.orders.create(orderRequest);
                orderId = order.get("id");
            }
            
            return ResponseEntity.ok(Map.of(
                "orderId", orderId,
                "amount", amount,
                "currency", "INR",
                "key", keyId
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, Object> payload) {
        try {
            String rzpPaymentId = (String) payload.get("razorpay_payment_id");
            String rzpOrderId = (String) payload.get("razorpay_order_id");
            String rzpSignature = (String) payload.get("razorpay_signature");
            Long bookingId = Long.valueOf(payload.get("bookingId").toString());

            // Mock verification if using dummy keys
            boolean isValid = true;
            if (!keyId.startsWith("rzp_test_dummy")) {
                JSONObject options = new JSONObject();
                options.put("razorpay_order_id", rzpOrderId);
                options.put("razorpay_payment_id", rzpPaymentId);
                options.put("razorpay_signature", rzpSignature);
                isValid = Utils.verifyPaymentSignature(options, keySecret);
            }

            if (isValid) {
                Booking booking = bookingRepository.findById(bookingId).orElseThrow();
                
                Payment payment = paymentRepository.findByBookingId(bookingId).orElse(new Payment());
                payment.setBooking(booking);
                payment.setAmount(booking.getVendorService().getPrice());
                payment.setRazorpayPaymentId(rzpPaymentId);
                payment.setStatus("PAID");
                payment.setPaidAt(LocalDateTime.now());
                paymentRepository.save(payment);

                booking.setStatus("PAID");
                bookingRepository.save(booking);

                try {
                    if (booking.getWedding() != null && booking.getWedding().getCustomer() != null) {
                        notificationService.sendNotification(booking.getWedding().getCustomer(), "Payment of ₹" + payment.getAmount() + " successful for booking " + booking.getVendorService().getServiceName());
                    }
                    if (booking.getVendorService() != null && booking.getVendorService().getVendor() != null && booking.getVendorService().getVendor().getUser() != null) {
                        com.wedplan.entity.User vendorUser = booking.getVendorService().getVendor().getUser();
                        String msg = "Customer " + booking.getWedding().getCustomer().getFullName() + " has paid ₹" + payment.getAmount() + " for your service: " + booking.getVendorService().getServiceName();
                        notificationService.sendNotification(vendorUser, msg);
                        emailService.sendEmail(vendorUser.getEmail(), "New Payment Received - " + booking.getVendorService().getServiceName(), msg + "\n\nPlease check your dashboard for more details.");
                    }
                } catch (Exception e) { e.printStackTrace(); }

                return ResponseEntity.ok(Map.of("message", "Payment verified and successful"));
            } else {
                return ResponseEntity.status(400).body(Map.of("error", "Invalid signature"));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/mock")
    public ResponseEntity<?> mockPayment(@RequestBody Map<String, Object> payload) {
        try {
            Long bookingId = Long.valueOf(payload.get("bookingId").toString());
            Booking booking = bookingRepository.findById(bookingId).orElseThrow();
            
            Payment payment = paymentRepository.findByBookingId(bookingId).orElse(new Payment());
            payment.setBooking(booking);
            payment.setAmount(booking.getVendorService().getPrice());
            payment.setRazorpayPaymentId("mock_txn_" + UUID.randomUUID().toString().substring(0, 8));
            payment.setStatus("PAID");
            payment.setPaidAt(LocalDateTime.now());
            paymentRepository.save(payment);

            booking.setStatus("PAID");
            bookingRepository.save(booking);

            try {
                if (booking.getWedding() != null && booking.getWedding().getCustomer() != null) {
                    notificationService.sendNotification(booking.getWedding().getCustomer(), "Payment of ₹" + payment.getAmount() + " successful for booking " + booking.getVendorService().getServiceName());
                }
                if (booking.getVendorService() != null && booking.getVendorService().getVendor() != null && booking.getVendorService().getVendor().getUser() != null) {
                    com.wedplan.entity.User vendorUser = booking.getVendorService().getVendor().getUser();
                    String msg = "Customer " + booking.getWedding().getCustomer().getFullName() + " has paid ₹" + payment.getAmount() + " for your service: " + booking.getVendorService().getServiceName();
                    notificationService.sendNotification(vendorUser, msg);
                    emailService.sendEmail(vendorUser.getEmail(), "New Payment Received - " + booking.getVendorService().getServiceName(), msg + "\n\nPlease check your dashboard for more details.");
                }
            } catch (Exception e) { e.printStackTrace(); }

            return ResponseEntity.ok(Map.of("message", "Mock payment successful"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
}