package com.dietplanner.controller;

import com.dietplanner.dto.ApiResponse;
import com.dietplanner.dto.LoginRequest;
import com.dietplanner.dto.RegisterRequest;
import com.dietplanner.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse> register(@Valid @RequestBody RegisterRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(authService.register(request)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse> login(@Valid @RequestBody LoginRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(authService.login(request)));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(ApiResponse.error("Invalid email or password"));
        }
    }
}
