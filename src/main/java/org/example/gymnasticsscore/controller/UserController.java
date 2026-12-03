package org.example.gymnasticsscore.controller;

import jakarta.validation.Valid;
import org.example.gymnasticsscore.dto.ChangePasswordDTO;
import org.example.gymnasticsscore.dto.RegisterDTO;
import org.example.gymnasticsscore.dto.ResetPasswordDTO;
import org.example.gymnasticsscore.dto.RoleDTO;
import org.example.gymnasticsscore.model.AppUser;
import org.example.gymnasticsscore.service.AppUserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {

    private final AppUserService appUserService;

    public UserController(AppUserService appUserService) {
        this.appUserService = appUserService;
    }

    // Public: creates a parent account
    @PostMapping("/register")
    public AppUser register(@Valid @RequestBody RegisterDTO dto) {
        return appUserService.register(dto);
    }

    // Admin only: create an account directly, choosing its role. Used to add people without sign-up.
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public AppUser createAccount(@Valid @RequestBody RegisterDTO dto) {
        return appUserService.createAccountAsAdmin(dto);
    }

    // Requires login. The app calls this to check credentials and load the profile.
    @GetMapping("/me")
    public AppUser me(Authentication authentication) {
        return appUserService.getCurrentUser(authentication);
    }

    // Any signed-in user changes their own password (needs the current one)
    @PutMapping("/me/password")
    public void changeOwnPassword(@Valid @RequestBody ChangePasswordDTO dto, Authentication authentication) {
        appUserService.changeOwnPassword(dto, appUserService.getCurrentUser(authentication));
    }

    // Admin: list all accounts
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<AppUser> getAllUsers() {
        return appUserService.getAllUsers();
    }

    // Admin: set a temporary password for another account (e.g. they forgot it)
    @PutMapping("/{id}/password")
    @PreAuthorize("hasRole('ADMIN')")
    public void resetPassword(@PathVariable Long id, @Valid @RequestBody ResetPasswordDTO dto) {
        appUserService.resetPassword(id, dto.getNewPassword());
    }

    // Admin: change an account's role (ADMIN, PARENT, SUPPORTER)
    @PutMapping("/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public AppUser updateRole(
            @PathVariable Long id,
            @Valid @RequestBody RoleDTO dto,
            Authentication authentication) {
        return appUserService.updateRole(id, dto.getRole(), appUserService.getCurrentUser(authentication));
    }
}
