package com.mchakataji.enterprise.repository;

import com.mchakataji.enterprise.model.ProviderBooking;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProviderBookingRepository extends JpaRepository<ProviderBooking, Long> {
    List<ProviderBooking> findByUser_Email(String email);
    List<ProviderBooking> findByProvider_UserId(Long userId);
}
