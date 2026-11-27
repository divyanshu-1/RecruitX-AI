-- RecruitX AI - MySQL Relational Schema Reference
-- Note: Spring Boot JPA (spring.jpa.hibernate.ddl-auto=update) automatically
-- creates and updates these tables on startup. This file serves as documentation
-- and can also be executed manually if preferred.

CREATE DATABASE IF NOT EXISTS ai_job_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ai_job_db;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP(6) NOT NULL,
  updated_at TIMESTAMP(6) NOT NULL,
  INDEX idx_users_email (email),
  INDEX idx_users_role (role)
);

CREATE TABLE IF NOT EXISTS candidate_profiles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  headline VARCHAR(200),
  phone VARCHAR(30),
  location VARCHAR(120),
  years_of_experience INT,
  skills_summary TEXT,
  education_summary TEXT,
  portfolio_url VARCHAR(255),
  linkedin_url VARCHAR(255),
  bio TEXT,
  created_at TIMESTAMP(6) NOT NULL,
  updated_at TIMESTAMP(6) NOT NULL,
  CONSTRAINT fk_candidate_profile_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS hr_profiles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  company_name VARCHAR(180) NOT NULL,
  designation VARCHAR(120),
  company_website VARCHAR(255),
  company_location VARCHAR(120),
  company_description TEXT,
  phone VARCHAR(30),
  created_at TIMESTAMP(6) NOT NULL,
  updated_at TIMESTAMP(6) NOT NULL,
  CONSTRAINT fk_hr_profile_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS jobs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  hr_user_id BIGINT NOT NULL,
  title VARCHAR(180) NOT NULL,
  company_name VARCHAR(180) NOT NULL,
  location VARCHAR(120) NOT NULL,
  employment_type VARCHAR(30) NOT NULL,
  experience_required VARCHAR(80) NOT NULL,
  min_experience_years INT NOT NULL DEFAULT 0,
  required_skills_json TEXT NOT NULL,
  description TEXT NOT NULL,
  responsibilities TEXT,
  qualifications TEXT,
  salary_range VARCHAR(100),
  application_deadline DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP(6) NOT NULL,
  updated_at TIMESTAMP(6) NOT NULL,
  CONSTRAINT fk_jobs_hr_user FOREIGN KEY (hr_user_id) REFERENCES users(id),
  INDEX idx_jobs_hr_user (hr_user_id),
  INDEX idx_jobs_status (status),
  INDEX idx_jobs_location (location),
  INDEX idx_jobs_title (title),
  INDEX idx_jobs_company (company_name),
  INDEX idx_jobs_deadline (application_deadline)
);

CREATE TABLE IF NOT EXISTS resumes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  candidate_user_id BIGINT NOT NULL,
  title VARCHAR(180) NOT NULL,
  original_file_name VARCHAR(255) NOT NULL,
  stored_file_name VARCHAR(255) NOT NULL UNIQUE,
  file_path VARCHAR(500) NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  version INT NOT NULL DEFAULT 1,
  parent_resume_id BIGINT,
  page_count INT,
  chunk_count INT,
  extracted_text_preview TEXT,
  vector_indexed BOOLEAN NOT NULL DEFAULT FALSE,
  processing_status VARCHAR(20) NOT NULL DEFAULT 'PROCESSING',
  processing_error TEXT,
  created_at TIMESTAMP(6) NOT NULL,
  updated_at TIMESTAMP(6) NOT NULL,
  CONSTRAINT fk_resumes_candidate_user FOREIGN KEY (candidate_user_id) REFERENCES users(id),
  INDEX idx_resumes_candidate_user (candidate_user_id),
  INDEX idx_resumes_status (processing_status)
);

CREATE TABLE IF NOT EXISTS resume_analyses (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  candidate_user_id BIGINT NOT NULL,
  resume_id BIGINT NOT NULL,
  job_id BIGINT NOT NULL,
  resume_version INT NOT NULL,
  job_version INT NOT NULL,
  config_hash VARCHAR(64) NOT NULL,
  overall_score DOUBLE NOT NULL,
  skills_score DOUBLE NOT NULL,
  experience_score DOUBLE NOT NULL,
  education_score DOUBLE NOT NULL,
  projects_score DOUBLE NOT NULL,
  score_explanation TEXT,
  matching_skills_json TEXT,
  partial_skills_json TEXT,
  missing_skills_json TEXT,
  relevant_experience_json TEXT,
  education_relevance_json TEXT,
  project_relevance_json TEXT,
  strengths_json TEXT,
  improvements_json TEXT,
  suggestions_json TEXT,
  unavailable_info_json TEXT,
  evidence_json TEXT,
  summary TEXT,
  disclaimer VARCHAR(500),
  llm_model VARCHAR(80),
  created_at TIMESTAMP(6) NOT NULL,
  updated_at TIMESTAMP(6) NOT NULL,
  CONSTRAINT fk_analysis_candidate FOREIGN KEY (candidate_user_id) REFERENCES users(id),
  CONSTRAINT fk_analysis_resume FOREIGN KEY (resume_id) REFERENCES resumes(id),
  CONSTRAINT fk_analysis_job FOREIGN KEY (job_id) REFERENCES jobs(id),
  INDEX idx_analysis_candidate (candidate_user_id),
  INDEX idx_analysis_resume_job (resume_id, job_id),
  INDEX idx_analysis_cache (resume_id, job_id, resume_version, job_version, config_hash)
);

CREATE TABLE IF NOT EXISTS applications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  candidate_user_id BIGINT NOT NULL,
  job_id BIGINT NOT NULL,
  resume_id BIGINT NOT NULL,
  latest_analysis_id BIGINT,
  cover_note TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'APPLIED',
  compatibility_score DOUBLE,
  applied_at TIMESTAMP(6) NOT NULL,
  created_at TIMESTAMP(6) NOT NULL,
  updated_at TIMESTAMP(6) NOT NULL,
  CONSTRAINT uk_application_candidate_job UNIQUE (candidate_user_id, job_id),
  CONSTRAINT fk_app_candidate FOREIGN KEY (candidate_user_id) REFERENCES users(id),
  CONSTRAINT fk_app_job FOREIGN KEY (job_id) REFERENCES jobs(id),
  CONSTRAINT fk_app_resume FOREIGN KEY (resume_id) REFERENCES resumes(id),
  CONSTRAINT fk_app_analysis FOREIGN KEY (latest_analysis_id) REFERENCES resume_analyses(id),
  INDEX idx_applications_candidate (candidate_user_id),
  INDEX idx_applications_job (job_id),
  INDEX idx_applications_status (status),
  INDEX idx_applications_score (compatibility_score)
);

CREATE TABLE IF NOT EXISTS application_status_history (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  application_id BIGINT NOT NULL,
  previous_status VARCHAR(30),
  new_status VARCHAR(30) NOT NULL,
  changed_by_user_id BIGINT NOT NULL,
  remarks TEXT,
  changed_at TIMESTAMP(6) NOT NULL,
  CONSTRAINT fk_history_application FOREIGN KEY (application_id) REFERENCES applications(id),
  CONSTRAINT fk_history_changed_by FOREIGN KEY (changed_by_user_id) REFERENCES users(id),
  INDEX idx_history_application (application_id),
  INDEX idx_history_changed_at (changed_at)
);
