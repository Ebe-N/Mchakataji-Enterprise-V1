package com.mchakataji.enterprise.controller;

import com.mchakataji.enterprise.dto.AdminDtos.*;
import com.mchakataji.enterprise.exception.ApiException;
import com.mchakataji.enterprise.model.User;
import com.mchakataji.enterprise.model.UserRole;
import com.mchakataji.enterprise.repository.*;
import jakarta.validation.Valid;
import java.security.Principal;
import java.time.Instant;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final UserRepository users;
    private final ServiceRequestRepository serviceRequests;
    private final TenderApplicationRepository tenderApplications;
    private final ProviderBookingRepository providerBookings;
    private final UserSubscriptionRepository subscriptions;

    public AdminController(
            UserRepository users,
            ServiceRequestRepository serviceRequests,
            TenderApplicationRepository tenderApplications,
            ProviderBookingRepository providerBookings,
            UserSubscriptionRepository subscriptions) {
        this.users = users;
        this.serviceRequests = serviceRequests;
        this.tenderApplications = tenderApplications;
        this.providerBookings = providerBookings;
        this.subscriptions = subscriptions;
    }

    @GetMapping("/users")
    public List<UserSummary> listUsers() {
        return users.findAll().stream().map(this::toSummary).toList();
    }

    @GetMapping("/users/{id}")
    public UserSummary getUser(@PathVariable Long id) {
        return toSummary(users.findById(id)
            .orElseThrow(() -> ApiException.notFound("User not found.")));
    }

    @PatchMapping("/users/{id}/role")
    public UserSummary updateRole(@PathVariable Long id, @Valid @RequestBody UpdateRoleRequest req,
                                  Principal principal) {
        User target = users.findById(id)
            .orElseThrow(() -> ApiException.notFound("User not found."));

        // Prevent demoting the last admin
        if (target.getRole() == UserRole.ADMIN && req.role() != UserRole.ADMIN) {
            long adminCount = users.countByRole(UserRole.ADMIN);
            if (adminCount <= 1) {
                throw ApiException.badRequest("Cannot demote the last admin account.");
            }
        }

        target.setRole(req.role());
        return toSummary(users.save(target));
    }

    @PatchMapping("/users/{id}/active")
    public UserSummary toggleActive(@PathVariable Long id, @Valid @RequestBody ToggleActiveRequest req,
                                    Principal principal) {
        User target = users.findById(id)
            .orElseThrow(() -> ApiException.notFound("User not found."));
        target.setActive(req.active());
        return toSummary(users.save(target));
    }

    @GetMapping("/stats")
    public PlatformStats stats() {
        long total = users.count();
        long customers  = users.countByRole(UserRole.CUSTOMER);
        long providers  = users.countByRole(UserRole.PROVIDER);
        long suppliers  = users.countByRole(UserRole.SUPPLIER);
        long admins     = users.countByRole(UserRole.ADMIN);
        long requests   = serviceRequests.count();
        long apps       = tenderApplications.count();
        long bookings   = providerBookings.count();
        long activeSubs = subscriptions.countActiveSubscriptions(Instant.now());

        return new PlatformStats(total, customers, providers, suppliers, admins,
                                 requests, apps, bookings, activeSubs);
    }

    private UserSummary toSummary(User u) {
        return new UserSummary(u.getId(), u.getName(), u.getEmail(), u.getPhone(),
                               u.getRole(), u.getSsoProvider(), u.isActive(), u.getCreatedAt());
    }
}
