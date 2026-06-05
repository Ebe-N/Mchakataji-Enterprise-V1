package com.mchakataji.enterprise.repository;

import com.mchakataji.enterprise.model.ServiceRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {}
