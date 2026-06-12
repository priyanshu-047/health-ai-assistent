package com.dietplanner.util;

import org.springframework.core.io.InputStreamResource;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

/**
 * Wraps a MultipartFile so it can be forwarded in a RestTemplate multipart request.
 * InputStreamResource by default reports contentLength -1; overriding here preserves the actual size.
 */
public class MultipartFileResource extends InputStreamResource {

    private final String filename;
    private final long size;

    public MultipartFileResource(MultipartFile file) throws IOException {
        super(file.getInputStream());
        this.filename = file.getOriginalFilename();
        this.size = file.getSize();
    }

    @Override
    public String getFilename() {
        return filename;
    }

    @Override
    public long contentLength() {
        return size;
    }
}
