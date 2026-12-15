package org.example.gymnasticsscore.controller;

import jakarta.validation.Valid;
import org.example.gymnasticsscore.dto.MeetDTO;
import org.example.gymnasticsscore.dto.MeetResultsDTO.MeetResults;
import org.example.gymnasticsscore.model.Meet;
import org.example.gymnasticsscore.service.AppUserService;
import org.example.gymnasticsscore.service.MeetService;
import org.example.gymnasticsscore.service.ResultsService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/meets")
public class MeetController {

    private final MeetService meetService;
    private final ResultsService resultsService;
    private final AppUserService appUserService;

    public MeetController(MeetService meetService, ResultsService resultsService, AppUserService appUserService) {
        this.meetService = meetService;
        this.resultsService = resultsService;
        this.appUserService = appUserService;
    }

    // Parents and admins create meets. A parent can change the meets they created; admins can change any.
    // Only admins delete meets.
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public Meet createMeet(@Valid @RequestBody MeetDTO dto, Authentication authentication) {
        return meetService.createMeet(dto, appUserService.getCurrentUser(authentication));
    }

    @GetMapping
    public List<Meet> getAllMeets() {
        return meetService.getAllMeets();
    }

    @GetMapping("/{id}")
    public Meet getMeetById(@PathVariable Long id) {
        return meetService.getMeetById(id);
    }

    // Rankings per group for one meet
    @GetMapping("/{id}/results")
    public MeetResults getMeetResults(@PathVariable Long id) {
        return resultsService.getMeetResults(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public Meet updateMeet(
            @PathVariable Long id,
            @Valid @RequestBody MeetDTO dto,
            Authentication authentication) {

        return meetService.updateMeet(id, dto, appUserService.getCurrentUser(authentication));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteMeet(@PathVariable Long id) {
        meetService.deleteMeet(id);
    }
}
