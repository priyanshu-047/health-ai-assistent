package com.dietplanner.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ApiResponse {
    private boolean success;
    private String message;
    private Object data;

    public static ApiResponse ok(Object data) {
        return new ApiResponse(true, "Success", data);
    }

    public static ApiResponse error(String message) {
        return new ApiResponse(false, message, null);
    }
}
