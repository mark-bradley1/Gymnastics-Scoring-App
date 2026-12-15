package org.example.gymnasticsscore.controller;

import org.example.gymnasticsscore.dto.GymDTO;
import org.example.gymnasticsscore.model.Gym;
import org.example.gymnasticsscore.service.AppUserService;
import org.example.gymnasticsscore.service.GymService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/gyms")
public class GymController {

    private final GymService gymService;
    private final AppUserService appUserService;

    public GymController(GymService gymService, AppUserService appUserService) {
        this.gymService = gymService;
        this.appUserService = appUserService;
    }

    // Parents and admins add gyms. A parent can change the gyms they added; admins can change any.
    // Only admins delete gyms. Everyone can view them.
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public Gym createGym(@Valid @RequestBody GymDTO dto, Authentication authentication) {
        return gymService.createGym(dto, appUserService.getCurrentUser(authentication));
    }

    @GetMapping
    public List<Gym> getAllGyms() {
        return gymService.getAllGyms();
    }

    @GetMapping("/{id}")
    public Gym getGym(@PathVariable Long id) {
        return gymService.getGym(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public Gym updateGym(@PathVariable Long id, @Valid @RequestBody GymDTO dto, Authentication authentication) {
        return gymService.updateGym(id, dto, appUserService.getCurrentUser(authentication));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteGym(@PathVariable Long id) {
        gymService.deleteGym(id);
    }
}
