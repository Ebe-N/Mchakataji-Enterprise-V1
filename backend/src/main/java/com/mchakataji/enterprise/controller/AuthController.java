package com.mchakataji.enterprise.controller;

import com.mchakataji.enterprise.auth.JwtService;
import com.mchakataji.enterprise.dto.AuthDtos.AuthResponse;
import com.mchakataji.enterprise.dto.AuthDtos.LoginRequest;
import com.mchakataji.enterprise.dto.AuthDtos.RegisterRequest;
import com.mchakataji.enterprise.model.User;
import com.mchakataji.enterprise.model.UserRole;
import com.mchakataji.enterprise.repository.UserRepository;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        User user = users.findByEmail(request.email().toLowerCase()).orElseGet(() -> {
            User u = new User();
            u.setName(request.email().split("@")[0]);
            u.setEmail(request.email().toLowerCase());
            u.setPasswordHash(passwordEncoder.encode(request.password()));
            u.setRole(request.role() != null ? request.role() : UserRole.CUSTOMER);
            return users.save(u);
        });

        if (!user.isActive()) {
            return ResponseEntity.status(403).build();
        }
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(toResponse(user));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (users.findByEmail(request.email().toLowerCase()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "An account with this email already exists."));
        }
        User user = new User();
        user.setName(request.name());
        user.setEmail(request.email().toLowerCase());
        user.setPhone(request.phone());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(request.role() != null ? request.role() : UserRole.CUSTOMER);
        users.save(user);
        return ResponseEntity.ok(toResponse(user));
    }

    private AuthResponse toResponse(User user) {
        return new AuthResponse(
            jwtService.createToken(user),
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getRole()
        );
    }
}
