package org.example.gymnasticsscore.service;

import org.example.gymnasticsscore.dto.ChangePasswordDTO;
import org.example.gymnasticsscore.dto.RegisterDTO;
import org.example.gymnasticsscore.exception.BusinessRuleException;
import org.example.gymnasticsscore.exception.DuplicateResourceException;
import org.example.gymnasticsscore.exception.ResourceNotFoundException;
import org.example.gymnasticsscore.model.AppUser;
import org.example.gymnasticsscore.model.Role;
import org.example.gymnasticsscore.repository.AppUserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
public class AppUserService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    public AppUserService(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Public sign-up. People can choose PARENT or SUPPORTER. Admins are never created here;
    // the first admin comes from server settings (see AdminBootstrap).
    public AppUser register(RegisterDTO dto) {
        Role requested = dto.getRole() == null ? Role.PARENT : dto.getRole();
        if (requested == Role.ADMIN) {
            throw new BusinessRuleException("Admin accounts can't be chosen at sign-up");
        }
        return saveNewAccount(dto, requested);
    }

    // Admin only: creates an account with any role, including another admin
    public AppUser createAccountAsAdmin(RegisterDTO dto) {
        Role role = dto.getRole() == null ? Role.PARENT : dto.getRole();
        return saveNewAccount(dto, role);
    }

    private AppUser saveNewAccount(RegisterDTO dto, Role role) {
        String email = normalizeEmail(dto.getEmail());

        if (appUserRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("An account with that email already exists");
        }

        AppUser user = new AppUser();
        user.setEmail(email);
        user.setFirstName(dto.getFirstName().trim());
        user.setLastName(dto.getLastName().trim());
        user.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        user.setRole(role);
        user.setConsentedAt(Instant.now());

        return appUserRepository.save(user);
    }

    public List<AppUser> getAllUsers() {
        return appUserRepository.findAll(Sort.by("lastName", "firstName"));
    }

    public AppUser updateRole(Long id, Role role, AppUser currentUser) {
        if (id.equals(currentUser.getId())) {
            throw new BusinessRuleException("You can't change your own role");
        }

        AppUser user = appUserRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setRole(role);

        return appUserRepository.save(user);
    }

    // Any signed-in user changes their own password. The current password must be correct.
    public void changeOwnPassword(ChangePasswordDTO dto, AppUser currentUser) {
        AppUser user = appUserRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(dto.getCurrentPassword(), user.getPasswordHash())) {
            throw new BusinessRuleException("The current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(dto.getNewPassword()));
        appUserRepository.save(user);
    }

    // Admin only: sets a temporary password for an account, e.g. when someone forgets theirs.
    // There is no email reset yet, so the admin shares the new password with the person.
    public void resetPassword(Long id, String newPassword) {
        AppUser user = appUserRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        appUserRepository.save(user);
    }

    public AppUser getCurrentUser(Authentication authentication) {
        if (authentication == null) {
            throw new AuthenticationCredentialsNotFoundException("Not logged in");
        }
        return appUserRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
