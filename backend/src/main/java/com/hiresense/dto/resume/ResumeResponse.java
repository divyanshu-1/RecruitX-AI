package com.hiresense.dto.resume;

import com.hiresense.entity.ResumeProcessingStatus;
import java.time.Instant;

public class ResumeResponse {
    private Long id;
    private Long candidateUserId;
    private String title;
    private String originalFileName;
    private Long fileSizeBytes;
    private Integer version;
    private Long parentResumeId;
    private Integer pageCount;
    private Integer chunkCount;
    private String extractedTextPreview;
    private boolean vectorIndexed;
    private ResumeProcessingStatus processingStatus;
    private String processingError;
    private Instant createdAt;
    private Instant updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getCandidateUserId() { return candidateUserId; }
    public void setCandidateUserId(Long candidateUserId) { this.candidateUserId = candidateUserId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getOriginalFileName() { return originalFileName; }
    public void setOriginalFileName(String originalFileName) { this.originalFileName = originalFileName; }
    public Long getFileSizeBytes() { return fileSizeBytes; }
    public void setFileSizeBytes(Long fileSizeBytes) { this.fileSizeBytes = fileSizeBytes; }
    public Integer getVersion() { return version; }
    public void setVersion(Integer version) { this.version = version; }
    public Long getParentResumeId() { return parentResumeId; }
    public void setParentResumeId(Long parentResumeId) { this.parentResumeId = parentResumeId; }
    public Integer getPageCount() { return pageCount; }
    public void setPageCount(Integer pageCount) { this.pageCount = pageCount; }
    public Integer getChunkCount() { return chunkCount; }
    public void setChunkCount(Integer chunkCount) { this.chunkCount = chunkCount; }
    public String getExtractedTextPreview() { return extractedTextPreview; }
    public void setExtractedTextPreview(String extractedTextPreview) { this.extractedTextPreview = extractedTextPreview; }
    public boolean isVectorIndexed() { return vectorIndexed; }
    public void setVectorIndexed(boolean vectorIndexed) { this.vectorIndexed = vectorIndexed; }
    public ResumeProcessingStatus getProcessingStatus() { return processingStatus; }
    public void setProcessingStatus(ResumeProcessingStatus processingStatus) { this.processingStatus = processingStatus; }
    public String getProcessingError() { return processingError; }
    public void setProcessingError(String processingError) { this.processingError = processingError; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
