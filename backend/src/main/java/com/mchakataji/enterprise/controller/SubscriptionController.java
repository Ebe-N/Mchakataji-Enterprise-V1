package com.mchakataji.enterprise.controller;

import com.mchakataji.enterprise.dto.SubscriptionDtos.*;
import com.mchakataji.enterprise.model.User;
import com.mchakataji.enterprise.model.UserSubscription;
import com.mchakataji.enterprise.repository.UserRepository;
import com.mchakataji.enterprise.repository.UserSubscriptionRepository;
import java.security.Principal;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {
    private final UserRepository users;
    private final UserSubscriptionRepository subscriptions;

    @Value("${flutterwave.public-key}")
    private String flutterwavePublicKey;

    private static final Map<String, Integer> TIER_PRICES = Map.of(
        "basic",    5000,
        "standard", 10000,
        "premium",  15000
    );

    public SubscriptionController(UserRepository users, UserSubscriptionRepository subscriptions) {
        this.users = users;
        this.subscriptions = subscriptions;
    }

    @GetMapping("/status")
    public SubscriptionStatus status(Principal principal) {
        User user = currentUser(principal);
        Optional<UserSubscription> active = subscriptions.findActiveByUserId(user.getId(), Instant.now());
        if (active.isEmpty()) {
            return new SubscriptionStatus(false, null, null, null, null);
        }
        UserSubscription sub = active.get();
        return new SubscriptionStatus(true, sub.getTier(), sub.getPrice(),
                                      sub.getExpiresAt(), sub.getPaymentStatus());
    }

    @PostMapping("/initiate")
    public ResponseEntity<InitiateResponse> initiate(@RequestBody InitiateRequest req, Principal principal) {
        User user = currentUser(principal);
        String tier = req.tier().toLowerCase();
        Integer amount = TIER_PRICES.get(tier);
        if (amount == null) {
            return ResponseEntity.badRequest().build();
        }

        String txRef = "MCH-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();

        // Pre-create subscription record with pending status
        UserSubscription sub = new UserSubscription();
        sub.setUser(user);
        sub.setTier(tier);
        sub.setPrice(amount);
        sub.setPaymentReference(txRef);
        sub.setPaymentStatus("pending");
        sub.setExpiresAt(Instant.now().plusSeconds(30L * 24 * 60 * 60));
        subscriptions.save(sub);

        return ResponseEntity.ok(new InitiateResponse(
            txRef, tier, amount, "TZS",
            req.email() != null ? req.email() : user.getEmail(),
            req.fullName() != null ? req.fullName() : user.getName(),
            req.phone() != null ? req.phone() : user.getPhone(),
            flutterwavePublicKey
        ));
    }

    private User currentUser(Principal principal) {
        return users.findByEmail(principal.getName()).orElseThrow();
    }
}
