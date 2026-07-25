package com.wedplan.service;

import com.wedplan.entity.Wedding;
import com.wedplan.exception.ResourceNotFoundException;
import com.wedplan.repository.WeddingRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WeddingService {

    private final WeddingRepository weddingRepository;

    public WeddingService(WeddingRepository weddingRepository) {
        this.weddingRepository = weddingRepository;
    }

    public Wedding createWedding(Wedding wedding) {
        return weddingRepository.save(wedding);
    }

    public List<Wedding> getAllWeddings() {
        return weddingRepository.findAll();
    }

    public List<Wedding> getWeddingsByCustomerId(Long customerId) {
        return weddingRepository.findByCustomerId(customerId);
    }

    public Wedding getWeddingById(Long id) {
        return weddingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Wedding not found with id: " + id));
    }

    public Wedding updateWedding(Long id, Wedding weddingDetails) {
        Wedding wedding = getWeddingById(id);
        wedding.setTitle(weddingDetails.getTitle());
        wedding.setWeddingDate(weddingDetails.getWeddingDate());
        wedding.setTotalBudget(weddingDetails.getTotalBudget());
        wedding.setVenue(weddingDetails.getVenue());
        wedding.setExpectedGuests(weddingDetails.getExpectedGuests());
        wedding.setTheme(weddingDetails.getTheme());
        wedding.setStory(weddingDetails.getStory());
        wedding.setStatus(weddingDetails.getStatus());
        return weddingRepository.save(wedding);
    }

    public void deleteWedding(Long id) {
        Wedding wedding = getWeddingById(id);
        weddingRepository.delete(wedding);
    }
}