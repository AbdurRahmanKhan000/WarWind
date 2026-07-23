package com.warwind.service;

import com.warwind.dto.auth.AuthResponse;
import com.warwind.dto.auth.LoginRequest;
import com.warwind.dto.auth.RegisterRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);
}

