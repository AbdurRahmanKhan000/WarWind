package com.warwind.service.impl;

import com.warwind.domain.Role;
import com.warwind.domain.UserAccount;
import com.warwind.dto.auth.AuthResponse;
import com.warwind.dto.auth.LoginRequest;
import com.warwind.dto.auth.RegisterRequest;
import com.warwind.repository.UserRepository;
import com.warwind.security.JwtService;
import com.warwind.service.AuthService;
import java.util.LinkedHashSet;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email is already registered");
        }

        UserAccount user = new UserAccount();
        user.setDisplayName(request.displayName());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRoles(new LinkedHashSet<>(java.util.List.of(Role.ANALYST)));
        userRepository.save(user);
        return response(user);
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        UserAccount user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        if (!user.isActive() || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid credentials");
        }
        return response(user);
    }

    private AuthResponse response(UserAccount user) {
        return new AuthResponse(jwtService.generateToken(user), "Bearer", jwtService.expiresAt(),
                user.getDisplayName(), user.getEmail(), user.getRoles());
    }
}

