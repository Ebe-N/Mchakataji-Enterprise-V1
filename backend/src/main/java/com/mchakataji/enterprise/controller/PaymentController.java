package com.mchakataji.enterprise.controller;

import com.mchakataji.enterprise.dto.PaymentDtos.VerifyRequest;
import com.mchakataji.enterprise.dto.PaymentDtos.VerifyResponse;
import com.mchakataji.enterprise.exception.ApiException;
import com.mchakataji.enterprise.model.UserSubscription;
import com.mchakataji.enterprise.repository.UserSubscriptionRepository;
import jakarta.validation.Valid;
import java.security.Principal;
import java.time.Instant;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final UserSubscriptionRepository subscriptions;
    private final WebClient webClient;

    @Value("${flutterwave.secret-key}")
    private String flutterwaveSecretKey;

    @Value("${flutterwave.verify-url}")
    private String verifyUrl;

    public PaymentController(UserSubscriptionRepository subscriptions, WebClient.Builder webClientBuilder) {
        this.subscriptions = subscriptions;
        this.webClient = webClientBuilder.build();
    }

    @PostMapping("/verify")
    public ResponseEntity<VerifyResponse> verify(@Valid @RequestBody VerifyRequest req, Principal principal) {
        // Find pending subscription by tx_ref
        UserSubscription sub = subscriptions.findByPaymentReference(req.txRef())
            .orElseThrow(() -> ApiException.notFound("Payment reference not found."));

        if ("completed".equals(sub.getPaymentStatus())) {
            return ResponseEntity.ok(new VerifyResponse(true, "Already activated.", sub.getTier(),
                                                        sub.getExpiresAt().toString()));
        }

        // Verify with Flutterwave
        try {
            Map<?, ?> response = webClient.get()
                .uri(String.format(verifyUrl, req.transactionId()))
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + flutterwaveSecretKey)
                .retrieve()
                .bodyToMono(Map.class)
                .block();

            if (response == null || !"success".equals(response.get("status"))) {
                throw ApiException.badRequest("Payment verification failed.");
            }

            Map<?, ?> data = (Map<?, ?>) response.get("data");
            String flwStatus = (String) data.get("status");
            String flwTxRef = (String) data.get("tx_ref");

            if (!"successful".equalsIgnoreCase(flwStatus) || !req.txRef().equals(flwTxRef)) {
                throw ApiException.badRequest("Payment was not successful.");
            }

            // Activate subscription
            sub.setPaymentStatus("completed");
            sub.setStartDate(Instant.now());
            sub.setExpiresAt(Instant.now().plusSeconds(30L * 24 * 60 * 60));
            sub.setPaymentMethod("flutterwave");
            subscriptions.save(sub);

            return ResponseEntity.ok(new VerifyResponse(true, "Subscription activated.",
                                                        sub.getTier(), sub.getExpiresAt().toString()));
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                                   "Payment verification service unavailable. Please contact support.");
        }
    }
}
