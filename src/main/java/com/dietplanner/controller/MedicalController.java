package com.dietplanner.controller;

import com.dietplanner.dto.ApiResponse;
import com.dietplanner.util.MultipartFileResource;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/medical")
@RequiredArgsConstructor
public class MedicalController {

    private final RestTemplate restTemplate;

    @Value("${external.medical-api}")
    private String medicalApiUrl;

    /** Health check — publicly accessible, no auth required. */
    @GetMapping("/health")
    public ResponseEntity<?> health() {
        try {
            ResponseEntity<Map> res = restTemplate.getForEntity(medicalApiUrl + "/health", Map.class);
            return ResponseEntity.ok(res.getBody());
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("status", "unavailable", "error", e.getMessage()));
        }
    }

    /** Info endpoint — publicly accessible. */
    @GetMapping("/info")
    public ResponseEntity<?> info() {
        try {
            ResponseEntity<Map> res = restTemplate.getForEntity(medicalApiUrl + "/", Map.class);
            return ResponseEntity.ok(res.getBody());
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("error", e.getMessage()));
        }
    }

    /** Analyze medical report from plain text. */
    @PostMapping("/text")
    public ResponseEntity<?> analyzeText(@RequestBody Map<String, Object> body) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            ResponseEntity<Map> res = restTemplate.postForEntity(
                    medicalApiUrl + "/analyze/text", new HttpEntity<>(body, headers), Map.class);
            return ResponseEntity.ok(res.getBody());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Medical analysis failed: " + e.getMessage()));
        }
    }

    /** Analyze medical image (multipart upload). */
    @PostMapping(value = "/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> analyzeImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) String report_text,
            @RequestParam(required = false) String analysis_type
    ) {
        try {
            return ResponseEntity.ok(forwardMultipart(
                    medicalApiUrl + "/analyze/image", file, report_text, analysis_type));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Image analysis failed: " + e.getMessage()));
        }
    }

    /** Analyze using both image and text. */
    @PostMapping(value = "/both", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> analyzeBoth(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) String report_text,
            @RequestParam(required = false) String analysis_type
    ) {
        try {
            return ResponseEntity.ok(forwardMultipart(
                    medicalApiUrl + "/analyze/both", file, report_text, analysis_type));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Analysis failed: " + e.getMessage()));
        }
    }

    private Map<?, ?> forwardMultipart(
            String url, MultipartFile file, String reportText, String analysisType) throws Exception {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new MultipartFileResource(file));
        if (reportText != null) body.add("report_text", reportText);
        if (analysisType != null) body.add("analysis_type", analysisType);

        ResponseEntity<Map> res = restTemplate.postForEntity(
                url, new HttpEntity<>(body, headers), Map.class);
        return res.getBody();
    }
}
