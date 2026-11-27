package com.hiresense.dto.ai;

import com.fasterxml.jackson.annotation.JsonProperty;

public class AiProcessResponse {
    @JsonProperty("resume_id")
    private Long resumeId;

    @JsonProperty("candidate_id")
    private Long candidateId;

    @JsonProperty("resume_version")
    private Integer resumeVersion;

    @JsonProperty("page_count")
    private Integer pageCount;

    @JsonProperty("chunk_count")
    private Integer chunkCount;

    @JsonProperty("extracted_text_preview")
    private String extractedTextPreview;

    @JsonProperty("embedding_model")
    private String embeddingModel;

    @JsonProperty("collection_name")
    private String collectionName;

    private String status;

    public Long getResumeId() { return resumeId; }
    public void setResumeId(Long resumeId) { this.resumeId = resumeId; }
    public Long getCandidateId() { return candidateId; }
    public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
    public Integer getResumeVersion() { return resumeVersion; }
    public void setResumeVersion(Integer resumeVersion) { this.resumeVersion = resumeVersion; }
    public Integer getPageCount() { return pageCount; }
    public void setPageCount(Integer pageCount) { this.pageCount = pageCount; }
    public Integer getChunkCount() { return chunkCount; }
    public void setChunkCount(Integer chunkCount) { this.chunkCount = chunkCount; }
    public String getExtractedTextPreview() { return extractedTextPreview; }
    public void setExtractedTextPreview(String extractedTextPreview) { this.extractedTextPreview = extractedTextPreview; }
    public String getEmbeddingModel() { return embeddingModel; }
    public void setEmbeddingModel(String embeddingModel) { this.embeddingModel = embeddingModel; }
    public String getCollectionName() { return collectionName; }
    public void setCollectionName(String collectionName) { this.collectionName = collectionName; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
