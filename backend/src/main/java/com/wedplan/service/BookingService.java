package com.wedplan.service;

import com.wedplan.entity.Booking;
import com.wedplan.entity.User;
import com.wedplan.entity.VendorService;
import com.wedplan.exception.ResourceNotFoundException;
import com.wedplan.repository.BookingRepository;
import com.wedplan.repository.VendorServiceRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
import java.util.Arrays;
import java.util.stream.Collectors;

@Service
public class BookingService {
    private final BookingRepository repository;
    private final NotificationService notificationService;
    private final VendorServiceRepository vendorServiceRepository;
    private final EmailService emailService;

    public BookingService(BookingRepository repository, NotificationService notificationService, VendorServiceRepository vendorServiceRepository, EmailService emailService) { 
        this.repository = repository; 
        this.notificationService = notificationService;
        this.vendorServiceRepository = vendorServiceRepository;
        this.emailService = emailService;
    }

    public Booking createBooking(Booking booking) {
        if (booking.getRequestedAt() != null) {
            List<LocalDate> bookedDates = getBookedDatesForService(booking.getVendorService().getId());
            if (bookedDates.contains(booking.getRequestedAt().toLocalDate())) {
                throw new RuntimeException("This service is already booked on the selected date.");
            }
        }
        
        booking.setStatus("REQUESTED");
        booking.setRequestedAt(LocalDateTime.now());
        Booking saved = repository.save(booking);

        // Notify Vendor
        try {
            VendorService vs = vendorServiceRepository.findById(booking.getVendorService().getId()).orElse(null);
            if (vs != null && vs.getVendor() != null && vs.getVendor().getUser() != null) {
                User vendorUser = vs.getVendor().getUser();
                notificationService.sendNotification(vendorUser, "You have a new booking request for " + vs.getServiceName());
            }
        } catch (Exception e) { e.printStackTrace(); }

        return saved;
    }

    public List<Booking> getAllBookings() { return repository.findAll(); }

    public List<Booking> getBookingsByCustomerId(Long customerId) {
        return repository.findByWeddingCustomerIdOrderByRequestedAtDesc(customerId);
    }

    public Booking getBookingById(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
    }

    public List<Booking> getBookingsByWeddingId(Long id) { return repository.findByWeddingIdOrderByRequestedAtDesc(id); }

    public List<Booking> getBookingsByVendorId(Long id) { return repository.findByVendorServiceVendorIdOrderByRequestedAtDesc(id); }

    public Booking updateBookingStatus(Long id, String status) {
        Booking b = getBookingById(id);
        b.setStatus(status);
        Booking saved = repository.save(b);

        // Notify Customer
        try {
            if (b.getWedding() != null && b.getWedding().getCustomer() != null) {
                User customer = b.getWedding().getCustomer();
                String vendorName = b.getVendorService().getVendor().getBusinessName();
                String msg = vendorName + " has " + status.toLowerCase() + " your booking request for " + b.getVendorService().getServiceName() + ".";
                notificationService.sendNotification(customer, msg);

                if ("ACCEPTED".equalsIgnoreCase(status)) {
                    emailService.sendEmail(customer.getEmail(), "Booking Accepted - " + vendorName, msg + "\n\nPlease login to your dashboard to proceed with the payment.");
                }
            }
        } catch (Exception e) { e.printStackTrace(); }

        return saved;
    }

    public void deleteBooking(Long id) { repository.delete(getBookingById(id)); }

    public List<LocalDate> getBookedDatesForService(Long serviceId) {
        List<String> blockingStatuses = Arrays.asList("REQUESTED", "ACCEPTED", "CONFIRMED");
        List<Booking> bookings = repository.findByVendorServiceIdAndStatusIn(serviceId, blockingStatuses);
        return bookings.stream()
                .filter(b -> b.getRequestedAt() != null)
                .map(b -> b.getRequestedAt().toLocalDate())
                .distinct()
                .collect(Collectors.toList());
    }
}