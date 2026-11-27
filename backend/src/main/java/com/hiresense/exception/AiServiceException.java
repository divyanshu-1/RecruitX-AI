package com.hiresense.exception;

import org.springframework.http.HttpStatus;

public class AiServiceException extends ApiException {
    public AiServiceException(HttpStatus status, String errorCode, String message) {
        super(status, errorCode, message);
    }
}
