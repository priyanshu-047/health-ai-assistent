package com.dietplanner.repository;

import com.dietplanner.model.MealPlan;
import com.dietplanner.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MealPlanRepository extends JpaRepository<MealPlan, Long> {
    List<MealPlan> findByUserOrderByCreatedAtDesc(User user);
    Optional<MealPlan> findByIdAndUser(Long id, User user);
}
