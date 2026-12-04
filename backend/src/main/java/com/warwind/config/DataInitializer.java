package com.warwind.config;

import com.warwind.domain.Role;
import com.warwind.domain.UserAccount;
import com.warwind.repository.MilitaryIntelligenceRepository;
import com.warwind.repository.UserRepository;
import com.warwind.service.IntelligenceService;
import java.util.LinkedHashSet;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {
    private final UserRepository userRepository;
    private final MilitaryIntelligenceRepository militaryRepository;
    private final PasswordEncoder passwordEncoder;
    private final IntelligenceService intelligenceService;

    public DataInitializer(
            UserRepository userRepository,
            MilitaryIntelligenceRepository militaryRepository,
            PasswordEncoder passwordEncoder,
            IntelligenceService intelligenceService
    ) {
        this.userRepository = userRepository;
        this.militaryRepository = militaryRepository;
        this.passwordEncoder = passwordEncoder;
        this.intelligenceService = intelligenceService;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("strategist@warwind.local")) {
            UserAccount user = new UserAccount();
            user.setDisplayName("Strategic Commander");
            user.setEmail("strategist@warwind.local");
            user.setPasswordHash(passwordEncoder.encode("WarWind@2026"));
            user.setRoles(new LinkedHashSet<>(List.of(Role.ADMIN, Role.COMMANDER, Role.ANALYST)));
            userRepository.save(user);
        }

        if (militaryRepository.count() == 0) {
            intelligenceService.seedDemoData(35);
        }
    }
}

