package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.model.AppUser;
import org.example.gymnasticsscore.model.Role;
import org.example.gymnasticsscore.repository.AppUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

// Creates the first admin account at startup, from server settings, if no admin exists yet.
// Set ADMIN_EMAIL and ADMIN_PASSWORD on the server. Nothing is created if the settings are blank.
@Component
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;
    private final String adminFirstName;
    private final String adminLastName;

    public AdminBootstrap(AppUserRepository appUserRepository,
                          PasswordEncoder passwordEncoder,
                          @Value("${app.admin.email:}") String adminEmail,
                          @Value("${app.admin.password:}") String adminPassword,
                          @Value("${app.admin.first-name:Admin}") String adminFirstName,
                          @Value("${app.admin.last-name:Account}") String adminLastName) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.adminFirstName = adminFirstName;
        this.adminLastName = adminLastName;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (appUserRepository.existsByRole(Role.ADMIN)) {
            return;
        }
        if (adminEmail.isBlank()) {
            log.warn("No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD to create the first admin.");
            return;
        }

        String email = AppUserService.normalizeEmail(adminEmail);
        AppUser user = appUserRepository.findByEmail(email).orElseGet(AppUser::new);

        // A brand-new account needs a password; an existing account is simply promoted
        if (user.getId() == null) {
            if (adminPassword.length() < 8) {
                log.warn("ADMIN_PASSWORD must be at least 8 characters. No admin account was created.");
                return;
            }
            user.setEmail(email);
            user.setFirstName(adminFirstName.trim());
            user.setLastName(adminLastName.trim());
            user.setPasswordHash(passwordEncoder.encode(adminPassword));
        }
        user.setRole(Role.ADMIN);
        appUserRepository.save(user);

        log.info("Admin account ready for {}", email);
    }
}
