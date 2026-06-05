package com.mchakataji.enterprise.repository;

import com.mchakataji.enterprise.model.TenderApplication;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TenderApplicationRepository extends JpaRepository<TenderApplication, Long> {
    List<TenderApplication> findByUser_Email(String email);
    List<TenderApplication> findByTender_PublisherId(Long publisherId);
}
