package com.mchakataji.enterprise.auth;

import com.mchakataji.enterprise.model.User;
import com.mchakataji.enterprise.model.UserRole;
import com.mchakataji.enterprise.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

@Component
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {
    private final UserRepository users;
    private final JwtService jwtService;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    public OAuth2SuccessHandler(UserRepository users, JwtService jwtService) {
        this.users = users;
        this.jwtService = jwtService;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();
        Map<String, Object> attrs = oauthUser.getAttributes();

        String email = extractEmail(attrs);
        String name  = extractName(attrs);

        if (email == null || email.isBlank()) {
            response.sendRedirect(frontendUrl + "/login?error=oauth_no_email");
            return;
        }

        String provider = resolveProvider(request);
        User user = users.findByEmail(email.toLowerCase()).orElseGet(() -> createOAuthUser(email, name, provider));

        if (!user.isActive()) {
            response.sendRedirect(frontendUrl + "/login?error=account_suspended");
            return;
        }

        // Update SSO provider if not already set
        if (user.getSsoProvider() == null) {
            user.setSsoProvider(provider);
            users.save(user);
        }

        String token = jwtService.createToken(user);
        String redirect = UriComponentsBuilder.fromUriString(frontendUrl + "/oauth2/callback")
            .queryParam("token", token)
            .queryParam("provider", provider)
            .build().toUriString();

        response.sendRedirect(redirect);
    }

    private User createOAuthUser(String email, String name, String provider) {
        User user = new User();
        user.setEmail(email.toLowerCase());
        user.setName(name != null ? name : email.split("@")[0]);
        user.setSsoProvider(provider);
        user.setRole(UserRole.CUSTOMER);
        return users.save(user);
    }

    private String extractEmail(Map<String, Object> attrs) {
        Object email = attrs.get("email");
        return email != null ? email.toString() : null;
    }

    private String extractName(Map<String, Object> attrs) {
        if (attrs.containsKey("name")) return attrs.get("name").toString();
        String given  = attrs.containsKey("given_name")  ? attrs.get("given_name").toString()  : "";
        String family = attrs.containsKey("family_name") ? attrs.get("family_name").toString() : "";
        String full = (given + " " + family).trim();
        return full.isEmpty() ? null : full;
    }

    private String resolveProvider(HttpServletRequest request) {
        String uri = request.getRequestURI();
        if (uri.contains("google"))    return "google";
        if (uri.contains("microsoft")) return "microsoft";
        if (uri.contains("facebook"))  return "facebook";
        return "sso";
    }
}
