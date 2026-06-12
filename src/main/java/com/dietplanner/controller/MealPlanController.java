package com.dietplanner.controller;

import com.dietplanner.dto.ApiResponse;
import com.dietplanner.service.MealPlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/plans")
@RequiredArgsConstructor
public class MealPlanController {

    private final MealPlanService mealPlanService;

    /**
     * Generate adult meal plan — proxies to external AI API, saves result, returns raw AI response
     * so the AdultPlanner.jsx page receives the same shape it already handles.
     */
    @PostMapping("/adult")
    public ResponseEntity<?> generateAdultPlan(
            @RequestBody Map<String, Object> formData,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        try {
            return ResponseEntity.ok(mealPlanService.generateAdultPlan(userDetails.getUsername(), formData));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Failed to generate plan: " + e.getMessage()));
        }
    }

    /**
     * Generate child diet plan — proxies to external AI API, saves result, returns raw AI response.
     */
    @PostMapping("/child")
    public ResponseEntity<?> generateChildPlan(
            @RequestBody Map<String, Object> formData,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        try {
            return ResponseEntity.ok(mealPlanService.generateChildPlan(userDetails.getUsername(), formData));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Failed to generate plan: " + e.getMessage()));
        }
    }

    /** List all saved plans for the authenticated user (newest first). */
    @GetMapping
    public ResponseEntity<ApiResponse> getUserPlans(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(mealPlanService.getUserPlans(userDetails.getUsername())));
    }

    /** Delete a plan owned by the authenticated user. */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deletePlan(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        try {
            mealPlanService.deletePlan(id, userDetails.getUsername());
            return ResponseEntity.ok(ApiResponse.ok("Plan deleted"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
