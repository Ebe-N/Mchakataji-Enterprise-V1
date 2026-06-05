package com.mchakataji.enterprise.dto;

import com.mchakataji.enterprise.model.UserRole;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;

public class AdminDtos {

    public record UserSummary(
        Long id,
        String name,
        String email,
        String phone,
        UserRole role,
        String ssoProvider,
        boolean active,
        Instant createdAt
    ) {}

    public record UpdateRoleRequest(
        @NotNull UserRole role
    ) {}

    public record ToggleActiveRequest(
        boolean active
    ) {}

    public record PlatformStats(
        long totalUsers,
        long customers,
        long providers,
        long suppliers,
        long admins,
        long serviceRequests,
        long tenderApplications,
        long providerBookings,
        long activeSubscriptions
    ) {}
}
