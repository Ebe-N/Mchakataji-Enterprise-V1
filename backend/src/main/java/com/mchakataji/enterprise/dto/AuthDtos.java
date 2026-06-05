package com.mchakataji.enterprise.dto;

import com.mchakataji.enterprise.model.UserRole;

public class AuthDtos {
    public record LoginRequest(String email, String password, UserRole role) {}
    public record RegisterRequest(String name, String email, String phone, String password, UserRole role) {}
    public record AuthResponse(String token, Long id, String name, String email, UserRole role) {}
}
