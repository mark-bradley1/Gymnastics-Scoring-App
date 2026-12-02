package org.example.gymnasticsscore.controller;

import jakarta.validation.Valid;
import org.example.gymnasticsscore.dto.MeetEntryDTO;
import org.example.gymnasticsscore.model.MeetEntry;
import org.example.gymnasticsscore.service.MeetEntryService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/meet-entries")
public class MeetEntryController {

    private final MeetEntryService meetEntryService;

    public MeetEntryController(MeetEntryService meetEntryService) {
        this.meetEntryService = meetEntryService;
    }

    // Parents and admins add and remove gymnasts from meets
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public MeetEntry createMeetEntry(@Valid @RequestBody MeetEntryDTO dto) {
        return meetEntryService.createMeetEntry(dto);
    }

    // Optional filter: GET /meet-entries?meetId=1
    @GetMapping
    public List<MeetEntry> getMeetEntries(@RequestParam(required = false) Long meetId) {
        return meetEntryService.getMeetEntries(meetId);
    }

    @GetMapping("/{id}")
    public MeetEntry getMeetEntry(@PathVariable Long id) {
        return meetEntryService.getMeetEntry(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public MeetEntry updateMeetEntry(@PathVariable Long id, @Valid @RequestBody MeetEntryDTO dto) {
        return meetEntryService.updateMeetEntry(id, dto);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public void deleteMeetEntry(@PathVariable Long id) {
        meetEntryService.deleteMeetEntry(id);
    }
}
