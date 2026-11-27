package com.hiresense.service;

import com.hiresense.config.AppProperties;
import com.hiresense.exception.BadRequestException;
import com.hiresense.exception.ResourceNotFoundException;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {

    private final Path uploadRoot;
    private final long maxPdfSizeBytes;

    public FileStorageService(AppProperties appProperties) {
        this.uploadRoot = Paths.get(appProperties.getStorage().getUploadDir()).toAbsolutePath().normalize();
        this.maxPdfSizeBytes = appProperties.getStorage().getMaxPdfSizeBytes();
        try {
            Files.createDirectories(this.uploadRoot);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize upload directory: " + this.uploadRoot, ex);
        }
    }

    public StoredFileResult storePdf(MultipartFile file, Long candidateId) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a PDF resume file to upload.");
        }
        if (file.getSize() > maxPdfSizeBytes) {
            throw new BadRequestException("Resume PDF exceeds the maximum allowed size of 5 MB.");
        }

        String originalName = file.getOriginalFilename() != null ? Paths.get(file.getOriginalFilename()).getFileName().toString() : "resume.pdf";
        if (!originalName.toLowerCase().endsWith(".pdf")) {
            throw new BadRequestException("Only PDF (.pdf) files are allowed.");
        }

        String contentType = file.getContentType();
        if (contentType != null
            && !contentType.equalsIgnoreCase("application/pdf")
            && !contentType.equalsIgnoreCase("application/x-pdf")
            && !contentType.equalsIgnoreCase("application/octet-stream")) {
            throw new BadRequestException("Invalid MIME type. Only PDF documents are allowed.");
        }

        try {
            byte[] header = new byte[5];
            try (var is = file.getInputStream()) {
                int read = is.read(header);
                if (read < 5 || !"%PDF-".equals(new String(header, StandardCharsets.US_ASCII))) {
                    throw new BadRequestException("Invalid PDF file signature. File is not a genuine PDF.");
                }
            }

            String storedName = "cand_" + candidateId + "_" + UUID.randomUUID() + ".pdf";
            Path targetPath = uploadRoot.resolve(storedName).normalize();
            if (!targetPath.startsWith(uploadRoot)) {
                throw new BadRequestException("Invalid file destination path.");
            }

            try (var is = file.getInputStream()) {
                Files.copy(is, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }

            return new StoredFileResult(originalName, storedName, targetPath.toString(), file.getSize(), "application/pdf");
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store PDF file safely.", ex);
        }
    }

    public Resource loadAsResource(String storedFileName) {
        try {
            Path filePath = uploadRoot.resolve(storedFileName).normalize();
            if (!filePath.startsWith(uploadRoot) || !Files.exists(filePath)) {
                throw new ResourceNotFoundException("Resume PDF file not found on storage.");
            }
            return new UrlResource(filePath.toUri());
        } catch (ResourceNotFoundException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResourceNotFoundException("Could not read stored resume PDF file.");
        }
    }

    public void deleteStoredFile(String storedFileName) {
        try {
            Path filePath = uploadRoot.resolve(storedFileName).normalize();
            if (filePath.startsWith(uploadRoot)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException ignored) {
        }
    }

    public record StoredFileResult(
        String originalFileName,
        String storedFileName,
        String filePath,
        long sizeBytes,
        String mimeType
    ) {}
}
