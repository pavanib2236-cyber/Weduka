package com.wedplan.controller;

import com.wedplan.entity.Checklist;
import com.wedplan.entity.Wedding;
import com.wedplan.repository.ChecklistRepository;
import com.wedplan.repository.WeddingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/checklists")
public class ChecklistController {

    @Autowired
    private ChecklistRepository checklistRepository;

    @Autowired
    private WeddingRepository weddingRepository;

    @GetMapping
    public ResponseEntity<List<Checklist>> getAllChecklists() {
        return ResponseEntity.ok(checklistRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<Checklist> createChecklist(@RequestBody Checklist checklist) {
        if (checklist.getWedding() == null || checklist.getWedding().getId() == null) {
            return ResponseEntity.badRequest().build();
        }
        Wedding wedding = weddingRepository.findById(checklist.getWedding().getId())
                .orElseThrow(() -> new RuntimeException("Wedding not found"));
        checklist.setWedding(wedding);
        return ResponseEntity.ok(checklistRepository.save(checklist));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Checklist> updateChecklist(@PathVariable Long id, @RequestBody Checklist details) {
        Checklist existing = checklistRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Checklist not found"));
        existing.setTaskName(details.getTaskName());
        existing.setCompleted(details.isCompleted());
        existing.setDescription(details.getDescription());
        return ResponseEntity.ok(checklistRepository.save(existing));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteChecklist(@PathVariable Long id) {
        checklistRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
