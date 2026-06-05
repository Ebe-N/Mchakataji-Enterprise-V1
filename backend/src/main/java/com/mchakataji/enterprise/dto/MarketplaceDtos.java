package com.mchakataji.enterprise.dto;

public class MarketplaceDtos {
    public record ServiceRequestDto(String service, String location, String budget, String schedule, String details) {}
    public record TenderApplicationDto(String companyName, String contact, String bidAmount, String notes) {}
    public record ProviderBookingDto(String service, String location, String schedule) {}
    public record IdResponse(Long id) {}

    public record BookingView(
        Long id,
        String providerName,
        String customerName,
        String customerEmail,
        String service,
        String location,
        String schedule,
        String status,
        String createdAt
    ) {}

    public record ApplicationView(
        Long id,
        Long tenderId,
        String tenderTitle,
        String tenderOrganization,
        String applicantName,
        String applicantEmail,
        String companyName,
        String contact,
        String bidAmount,
        String notes,
        String status,
        String submittedAt
    ) {}
}
