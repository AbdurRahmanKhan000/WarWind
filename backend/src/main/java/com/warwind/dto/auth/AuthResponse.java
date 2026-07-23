package com.warwind.dto.auth;

import com.warwind.domain.Role;
import java.time.Instant;
import java.util.Set;

public record AuthResponse(
        String token,
        String tokenType,
        Instant expiresAt,
        String displayName,
        String email,
        Set<Role> roles
) {
}

