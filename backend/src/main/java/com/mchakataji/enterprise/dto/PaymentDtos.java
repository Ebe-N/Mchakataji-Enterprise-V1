package com.mchakataji.enterprise.dto;

import jakarta.validation.constraints.NotBlank;

public class PaymentDtos {

    public record VerifyRequest(
        @NotBlank String transactionId,
        @NotBlank String txRef,
        @NotBlank String tier
    ) {}

    public record VerifyResponse(
        boolean success,
        String message,
        String tier,
        String expiresAt
    ) {}
}
