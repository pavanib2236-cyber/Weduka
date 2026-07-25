package com.wedplan.controller;

import com.wedplan.service.BudgetService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/budget")
@CrossOrigin(origins = "http://localhost:3000")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @GetMapping("/wedding/{weddingId}/summary")
    public ResponseEntity<Map<String, Object>> getBudgetSummary(@PathVariable Long weddingId) {
        return ResponseEntity.ok(budgetService.getBudgetSummary(weddingId));
    }
}
