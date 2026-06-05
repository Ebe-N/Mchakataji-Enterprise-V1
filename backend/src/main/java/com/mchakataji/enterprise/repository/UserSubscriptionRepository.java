package com.mchakataji.enterprise.repository;

import com.mchakataji.enterprise.model.UserSubscription;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface UserSubscriptionRepository extends JpaRepository<UserSubscription, Long> {

    @Query("SELECT s FROM UserSubscription s WHERE s.user.id = :userId " +
           "AND s.paymentStatus = 'completed' AND s.expiresAt > :now " +
           "ORDER BY s.expiresAt DESC LIMIT 1")
    Optional<UserSubscription> findActiveByUserId(Long userId, Instant now);

    @Query("SELECT s FROM UserSubscription s WHERE s.paymentReference = :ref")
    Optional<UserSubscription> findByPaymentReference(String ref);

    @Query("SELECT COUNT(s) FROM UserSubscription s WHERE s.paymentStatus = 'completed' AND s.expiresAt > :now")
    long countActiveSubscriptions(Instant now);
}
