package com.mchakataji.enterprise.dto;

import java.time.Instant;

public class SubscriptionDtos {

    public record SubscriptionStatus(
        boolean active,
        String tier,
        Integer price,
        Instant expiresAt,
        String paymentStatus
    ) {}

    public record InitiateRequest(
        String tier,
        String email,
        String fullName,
        String phone
    ) {}

    public record InitiateResponse(
        String txRef,
        String tier,
        Integer amount,
        String currency,
        String email,
        String fullName,
        String phone,
        String flutterwavePublicKey
    ) {}
}
