package org.example.gymnasticsscore.controller;

import jakarta.validation.Valid;
import org.example.gymnasticsscore.dto.MeetDTO;
import org.example.gymnasticsscore.dto.MeetResultsDTO.MeetResults;
import org.example.gymnasticsscore.model.Meet;
import org.example.gymnasticsscore.service.MeetService;
import org.example.gymnasticsscore.service.ResultsService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/meets")
public class MeetController {

    private final MeetService meetService;
    private final ResultsService resultsService;

    public MeetController(MeetService meetService, ResultsService resultsService) {
        this.meetService = meetService;
        this.resultsService = resultsService;
    }

    // Parents and admins create meets. Only admins change or delete them.
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public Meet createMeet(@Valid @RequestBody MeetDTO dto) {
        return meetService.createMeet(dto);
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
    @PreAuthorize("hasRole('ADMIN')")
    public Meet updateMeet(
            @PathVariable Long id,
            @Valid @RequestBody MeetDTO dto) {

        return meetService.updateMeet(id, dto);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteMeet(@PathVariable Long id) {
        meetService.deleteMeet(id);
    }
}
