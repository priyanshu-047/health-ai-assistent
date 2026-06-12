package com.dietplanner.service;

import com.dietplanner.dto.MealPlanResponse;
import com.dietplanner.model.MealPlan;
import com.dietplanner.model.User;
import com.dietplanner.repository.MealPlanRepository;
import com.dietplanner.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MealPlanService {

    private final MealPlanRepository mealPlanRepository;
    private final UserRepository userRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${external.adult-api}")
    private String adultApiUrl;

    @Value("${external.child-api}")
    private String childApiUrl;

    public Map<String, Object> generateAdultPlan(String email, Map<String, Object> formData) {
        Map<String, Object> apiResponse = callExternalApi(adultApiUrl, formData);
        savePlan(email, "adult", apiResponse);
        return apiResponse;
    }

    public Map<String, Object> generateChildPlan(String email, Map<String, Object> formData) {
        Map<String, Object> apiResponse = callExternalApi(childApiUrl, formData);
        savePlan(email, "child", apiResponse);
        return apiResponse;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> callExternalApi(String url, Map<String, Object> body) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        ResponseEntity<Map> response = restTemplate.postForEntity(
                url, new HttpEntity<>(body, headers), Map.class);
        if (response.getBody() == null) throw new RuntimeException("Empty response from AI API");
        return response.getBody();
    }

    private void savePlan(String email, String type, Map<String, Object> responseData) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        try {
            mealPlanRepository.save(MealPlan.builder()
                    .user(user)
                    .type(type)
                    .responseData(objectMapper.writeValueAsString(responseData))
                    .calories(extractDouble(responseData, "calories"))
                    .protein(extractDouble(responseData, "protein"))
                    .carbs(extractDouble(responseData, "carbs"))
                    .fats(extractDouble(responseData, "fats"))
                    .water(extractDouble(responseData, "water"))
                    .build());
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to serialize response data", e);
        }
    }

    public List<MealPlanResponse> getUserPlans(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return mealPlanRepository.findByUserOrderByCreatedAtDesc(user)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public void deletePlan(Long planId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        MealPlan plan = mealPlanRepository.findByIdAndUser(planId, user)
                .orElseThrow(() -> new RuntimeException("Plan not found or access denied"));
        mealPlanRepository.delete(plan);
    }

    private MealPlanResponse toResponse(MealPlan plan) {
        Object parsed;
        try {
            parsed = objectMapper.readValue(plan.getResponseData(), Object.class);
        } catch (Exception e) {
            parsed = plan.getResponseData();
        }
        return MealPlanResponse.builder()
                .id(plan.getId())
                .type(plan.getType())
                .responseData(parsed)
                .calories(plan.getCalories())
                .protein(plan.getProtein())
                .carbs(plan.getCarbs())
                .fats(plan.getFats())
                .water(plan.getWater())
                .createdAt(plan.getCreatedAt())
                .build();
    }

    private Double extractDouble(Map<String, Object> data, String key) {
        Object val = data.get(key);
        if (val == null) return null;
        if (val instanceof Number) return ((Number) val).doubleValue();
        try {
            String s = val.toString().replaceAll("[^0-9.]", "");
            return s.isEmpty() ? null : Double.parseDouble(s);
        } catch (Exception e) {
            return null;
        }
    }
}
