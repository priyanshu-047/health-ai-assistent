package com.dietplanner.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class MealPlanResponse {
    private Long id;
    private String type;
    private Object responseData;
    private Double calories;
    private Double protein;
    private Double carbs;
    private Double fats;
    private Double water;
    private LocalDateTime createdAt;
}
