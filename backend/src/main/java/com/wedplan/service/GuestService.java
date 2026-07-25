package com.wedplan.service;

import com.wedplan.entity.Guest;
import com.wedplan.exception.ResourceNotFoundException;
import com.wedplan.repository.GuestRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GuestService {

    private final GuestRepository guestRepository;

    public GuestService(GuestRepository guestRepository) {
        this.guestRepository = guestRepository;
    }

    public Guest createGuest(Guest guest) {
        return guestRepository.save(guest);
    }

    public List<Guest> getAllGuests() {
        return guestRepository.findAll();
    }

    public List<Guest> getGuestsByCustomerId(Long customerId) {
        return guestRepository.findByWeddingCustomerId(customerId);
    }

    public Guest getGuestById(Long id) {
        return guestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Guest not found with id: " + id));
    }

    public Guest updateGuest(Long id, Guest guestDetails) {
        Guest guest = getGuestById(id);
        guest.setName(guestDetails.getName());
        guest.setContact(guestDetails.getContact());
        guest.setRsvpStatus(guestDetails.getRsvpStatus());
        return guestRepository.save(guest);
    }

    public void deleteGuest(Long id) {
        Guest guest = getGuestById(id);
        guestRepository.delete(guest);
    }
}