package com.wedplan.service;

import com.wedplan.entity.Vendor;
import com.wedplan.entity.VendorService;
import com.wedplan.exception.ResourceNotFoundException;
import com.wedplan.repository.VendorRepository;
import com.wedplan.repository.VendorServiceRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class VendorProfileService {
    private final VendorRepository vRepo;
    private final VendorServiceRepository vsRepo;
    public VendorProfileService(VendorRepository vRepo, VendorServiceRepository vsRepo) { 
        this.vRepo = vRepo; this.vsRepo = vsRepo; 
    }

    public Vendor createVendor(Vendor v) { return vRepo.save(v); }
    public Vendor getVendorById(Long id) { return vRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Vendor not found")); }
    public Vendor getVendorByUserId(Long id) { return vRepo.findByUserId(id).orElseThrow(() -> new ResourceNotFoundException("Vendor not found")); }
    public List<Vendor> getVendorsByCategory(String cat) { return vRepo.findByServiceCategory(cat); }
    public List<Vendor> getVendorsByCity(String city) { return vRepo.findByCity(city); }
    public List<Vendor> getVendorsByCategoryAndCity(String cat, String city) { return vRepo.findByServiceCategoryAndCity(cat, city); }
    public List<Vendor> getAllVendors() { return vRepo.findAll(); }

    public Vendor updateVendor(Long id, Vendor d) {
        Vendor v = getVendorById(id);
        v.setBusinessName(d.getBusinessName()); v.setCategory(d.getCategory());
        v.setCity(d.getCity()); v.setPortfolioUrl(d.getPortfolioUrl());
        v.setImageUrl(d.getImageUrl());
        return vRepo.save(v);
    }

    public Vendor approveVendor(Long id) {
        Vendor v = getVendorById(id);
        v.setVerified(true);
        return vRepo.save(v);
    }

    public Vendor revokeVendor(Long id) {
        Vendor v = getVendorById(id);
        v.setVerified(false);
        return vRepo.save(v);
    }

    public void deleteVendor(Long id) { vRepo.delete(getVendorById(id)); }
    public VendorService addVendorService(VendorService vs) { return vsRepo.save(vs); }
    public List<VendorService> getVendorServicesByVendorId(Long id) { return vsRepo.findByVendorId(id); }
    public void deleteVendorService(Long id) { 
        VendorService vs = vsRepo.findById(id).orElse(null);
        if (vs != null) {
            vs.setActive(false);
            vsRepo.save(vs);
        }
    }
}