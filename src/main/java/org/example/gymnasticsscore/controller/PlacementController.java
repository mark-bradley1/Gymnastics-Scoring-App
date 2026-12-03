package org.example.gymnasticsscore.controller;

import jakarta.validation.Valid;
import org.example.gymnasticsscore.dto.PlaceDTO;
import org.example.gymnasticsscore.service.PlacementService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/meets/{meetId}/places")
public class PlacementController {

    private final PlacementService placementService;

    public PlacementController(PlacementService placementService) {
        this.placementService = placementService;
    }

    // Anyone who can enter scores can record the place a gymnast got
    @PutMapping
    @PreAuthorize("hasAnyRole('ADMIN','PARENT','SUPPORTER')")
    public void setPlace(@PathVariable Long meetId, @Valid @RequestBody PlaceDTO dto) {
        placementService.setPlace(meetId, dto);
    }
}
