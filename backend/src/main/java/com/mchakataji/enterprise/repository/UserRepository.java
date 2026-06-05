package com.mchakataji.enterprise.repository;

import com.mchakataji.enterprise.model.User;
import com.mchakataji.enterprise.model.UserRole;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    long countByRole(UserRole role);
}
