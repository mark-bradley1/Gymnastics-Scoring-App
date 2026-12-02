package org.example.gymnasticsscore.controller;

import org.example.gymnasticsscore.model.Gymnast;
import org.example.gymnasticsscore.dto.GymnastDTO;
import org.example.gymnasticsscore.dto.ParentLinkDTO;
import org.example.gymnasticsscore.service.AppUserService;
import org.example.gymnasticsscore.service.GymnastService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/gymnasts")
public class GymnastController {

    private final GymnastService gymnastService;
    private final AppUserService appUserService;

    public GymnastController(GymnastService gymnastService, AppUserService appUserService) {
        this.gymnastService = gymnastService;
        this.appUserService = appUserService;
    }

    // Parents and admins add, change, and delete gymnasts. Changes are limited to linked parents or an admin.
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public Gymnast createGymnast(@Valid @RequestBody GymnastDTO dto, Authentication authentication) {
        return gymnastService.createGymnast(dto, appUserService.getCurrentUser(authentication));
    }

    @GetMapping
    public List<Gymnast> getAllGymnasts() {
        return gymnastService.getAllGymnasts();
    }

    @GetMapping("/{id}")
    public Gymnast getGymnast(@PathVariable Long id) {
        return gymnastService.getGymnast(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public Gymnast updateGymnast(
            @PathVariable Long id,
            @Valid @RequestBody GymnastDTO dto,
            Authentication authentication) {
        return gymnastService.updateGymnast(id, dto, appUserService.getCurrentUser(authentication));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public void deleteGymnast(@PathVariable Long id, Authentication authentication) {
        gymnastService.deleteGymnast(id, appUserService.getCurrentUser(authentication));
    }

    // Link another parent (by email) to this gymnast
    @PostMapping("/{id}/parents")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public Gymnast addParent(
            @PathVariable Long id,
            @Valid @RequestBody ParentLinkDTO dto,
            Authentication authentication) {
        return gymnastService.addParent(id, dto.getEmail(), appUserService.getCurrentUser(authentication));
    }

    // Unlink a parent from this gymnast
    @DeleteMapping("/{id}/parents/{parentId}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public Gymnast removeParent(
            @PathVariable Long id,
            @PathVariable Long parentId,
            Authentication authentication) {
        return gymnastService.removeParent(id, parentId, appUserService.getCurrentUser(authentication));
    }
}
